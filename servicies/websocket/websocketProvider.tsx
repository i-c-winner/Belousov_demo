'use client';
import { WS } from '@/servicies/websocket/websocket';
import { useEffect } from 'react';

/**
 * Обертка для CSRender
 * @constructor
 */
function WebsocketProvider() {
  useEffect(() => {
    new WS();
  }, []);
  return null;
}

export default WebsocketProvider;
