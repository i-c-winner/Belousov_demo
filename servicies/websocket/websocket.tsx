'use client';
import { Channel, Socket } from 'phoenix';
import * as config from '@/lib/config';

const { WEBSOCKET_URL } = config;

class WS {
  private static instance: WS;
  ws: Socket | undefined;
  private subscriptions: Map<string, any> = new Map();
  private data: any;
  private channel: Channel | null = null;

  constructor() {
    if (!WS.instance) {
      this.ws = new Socket(WEBSOCKET_URL);
      this.ws.connect();
      this.channel = this.ws.channel('__absinthe__:control', {});

      this.channel
        .join()
        .receive('ok', () => {
          console.info('\u2705 канал __absinthe__:control создан и подключен ');
        })
        .receive('error', () => console.info('abscent error'));

      this.addListeners();
      WS.instance = this;
    }
    return WS.instance;
  }

  addListeners() {
    if (!this.channel) return;
    if (!this.ws) return;
    this.ws.onOpen(() => {
      console.info('WebSocket opened');
    });

    this.ws.onMessage((message: Record<string, any>) => {
      if (message.event === 'subscription:data') {
        this.subscribeProcessing(
          message.payload.result.data,
          message.payload.result.data.commentAdded.topicName
        );
      }
    });
    this.channel.onClose(() => {
      console.info('channel closed');
    });
  }

  subscribeProcessing(data: any, topicName: string) {
    console.info(`🔥 Новое сообщение в канале: ${topicName} `, data);
  }

  createSubscription(topicName: string) {
    if (!this.channel) return;
    if (!this.subscriptions.has(topicName)) {
      this.channel
        .push('doc', {
          query: `
           subscription {
           commentAdded(topicName: "${topicName}") {
            body
            id
            insertedAt
            topicName
              }    
              }
             `,
          variables: {},
        })
        .receive('ok', () => {
          console.info(`\u2705 подписка на  ${topicName} успешна`);
        })
        .receive('error', () => {
          console.error(`\u274c ошибка при установке ${topicName} подписки`);
        });
      this.subscriptions.set(topicName, topicName);
    }
  }
}

export { WS };
