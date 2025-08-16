import { getBaseUrl } from '@/servicies/url/getUrl';
import { MyButton } from '@/components/UI/myButton';
import { Box } from '@mui/system';
import './enterPage.scss';
import lazyDynamic from 'next/dynamic';
import { Typography } from '@mui/material';
import { getVersion } from '@/servicies/getVersion';

export const dynamic = 'force-dynamic';

// Ленивая загрузка компонента модального окна
const LazyComponent = lazyDynamic(() => {
  return import('../../lib/modal/disabledModal');
});

// Типы для панели, чтобы улучшить типизацию данных
type TPanelType = 'COMPLEX_DATA' | 'LABOR_DATA' | 'PRODUCTIVITY_DATA';
interface PanelData {
  panelTitle: string;
  panelType: TPanelType;
}

// Тексты для кнопок, соответствующие типам панелей
const buttonsText: Record<TPanelType, string> = {
  COMPLEX_DATA: 'OEE',
  PRODUCTIVITY_DATA: 'Продуктивность',
  LABOR_DATA: 'Трудоемкость',
};

// Определяем базовый URL для API запросов.
// NEXT_PUBLIC_BASE_URL должен быть установлен в вашей среде (например, .env файл)
// для продакшн-окружения. Для разработки используем http://localhost:3000.
// Убедитесь, что BASE_URL заканчивается на слеш, чтобы path корректно добавлялся.

/**
 * Страница с серверным рендерингом.
 * Данные для кнопок загружаются на сервере при каждом запросе.
 *
 * @returns {Promise<JSX.Element>}
 */
export default async function Page() {
  const baseUrl = getBaseUrl();
  const fullPath = `${baseUrl}api/getPanels`;
  let panelTypes: PanelData[] = [];
  try {
    const res = await fetch(fullPath, {
      // Используем полный URL
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
      cache: 'no-store',
    });

    if (!res.ok) {
      // !!! ДОБАВЬТЕ ЭТУ СТРОКУ, ЧТОБЫ УВИДЕТЬ СЫРОЙ ТЕКСТ ОТВЕТА !!!
      const responseText = await res.text();
      console.error('Raw non-OK response:', responseText);
      // Обработка ошибок HTTP-ответа
      // Если ответ не JSON, то res.json() вызовет ошибку.
      // Поэтому сначала логируем текст, а потом пытаемся парсить.
      try {
        const errorData = JSON.parse(responseText); // Попытаться получить детали ошибки из ответа
        throw new Error(
          `Failed to fetch panels: ${res.status} ${res.statusText} - ${errorData.message || 'Unknown error'}`
        );
      } catch (jsonError) {
        throw new Error(
          `Failed to fetch panels: ${res.status} ${res.statusText} - Response was not valid JSON. Raw: ${responseText.substring(0, 200)}...`
        );
      }
    }

    const data = await res.json();
    if (data && Array.isArray(data.data)) {
      panelTypes = data.data;
    } else {
      console.warn('API response does not contain an array in data.data:', data);
      panelTypes = [];
    }
  } catch (error: unknown) {
    console.error('Error fetching panel data for /enterPage:', error);
    // В случае ошибки, вы можете решить:
    // 1. Повторно выбросить ошибку, чтобы показать страницу ошибки Next.js.
    // 2. Отловить ошибку и отобразить запасной UI на странице.
    // Для данной ситуации, оставим throw, чтобы Next.js обработал ошибку.
    if (error instanceof Error) {
      throw new Error(`Failed to load panels: ${error.message}`);
    }
    throw new Error('An unknown error occurred while fetching panels.');
  }

  // Вспомогательная функция для получения текста кнопки
  function getTextButton(panelType: TPanelType): string {
    return buttonsText[panelType];
  }

  return (
    <Box className="enter-page">
      <div className="button-group_enter-page">
        {panelTypes.length > 0 ? (
          panelTypes.map((element) => {
            const panelType = element.panelType;
            return (
              <MyButton
                classes={'button'}
                variant="contained"
                openModal={true}
                text={getTextButton(panelType)}
                path={`/dashboards/${element.panelType}?mode=MONTHLY`}
                key={panelType} // Используем panelType как уникальный ключ
              />
            );
          })
        ) : (
          <p>Нет доступных панелей для отображения.</p>
        )}
      </div>
      <LazyComponent />
      <Typography
        sx={{
          position: 'absolute',
          top: 0,
          color: 'white',
        }}
      >
        Версия: {getVersion()}
      </Typography>
    </Box>
  );
}
