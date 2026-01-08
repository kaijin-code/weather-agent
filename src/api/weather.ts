import { Hono } from 'hono';

const weatherApi = new Hono();

// 和风天气 API (免费版)
const QWEATHER_KEY = Bun.env.QWEATHER_KEY || 'YOUR_QWEATHER_KEY';
const QWEATHER_BASE = 'https://devapi.qweather.com/v7';

// 通义千问 API
const DASHSCOPE_KEY = Bun.env.DASHSCOPE_KEY || 'YOUR_DASHSCOPE_KEY';

interface WeatherData {
  temp: string;
  feelsLike: string;
  condition: string;
  windDir: string;
  windScale: string;
  humidity: string;
  pressure: string;
  visibility: string;
  updateTime: string;
}

// 获取城市 ID
async function getCityId(city: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const res = await fetch(
      `https://geoapi.qweather.com/v2/city/lookup?location=${encodeURIComponent(city)}&key=${QWEATHER_KEY}`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);
    
    const data = await res.json();
    if (data?.code === '200' && data.location?.length > 0) {
      return data.location[0].id;
    }
  } catch (e) {
    console.error('获取城市ID失败:', e);
  }
  return null;
}

// 获取实时天气
async function getWeather(cityId: string): Promise<WeatherData | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const res = await fetch(
      `${QWEATHER_BASE}/weather/now?location=${cityId}&key=${QWEATHER_KEY}`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);
    
    const data = await res.json();
    if (data?.code === '200' && data.now) {
      const now = data.now;
      return {
        temp: now.temp,
        feelsLike: now.feelsLike,
        condition: now.text,
        windDir: now.windDir,
        windScale: now.windScale,
        humidity: now.humidity,
        pressure: now.pressure,
        visibility: now.vis,
        updateTime: new Date(now.obsTime).toLocaleString('zh-CN'),
      };
    }
  } catch (e) {
    console.error('获取天气失败:', e);
  }
  return null;
}

// 调用通义千问生成播报
async function generateBroadcast(
  city: string,
  weather: WeatherData,
  style: string,
  options: string
): Promise<string> {
  const stylePrompts: Record<string, string> = {
    casual: '轻松友好、亲切自然的语气',
    formal: '正式专业、严谨客观的语气',
    humorous: '幽默风趣、活泼有趣的语气',
    poetic: '诗意文艺、优美抒情的语气',
  };

  const optionsList = options.split(',');
  const includeLife = optionsList.includes('life');
  const includeClothing = optionsList.includes('clothing');
  const includeTravel = optionsList.includes('travel');

  const currentDate = new Date();
  const currentTime = `${currentDate.getHours().toString().padStart(2, '0')}:${currentDate.getMinutes().toString().padStart(2, '0')}`;

  const prompt = `你是一个专业的天气播报员。请根据以下天气数据，用${stylePrompts[style] || '轻松友好的语气'}为${city}生成一段天气播报。

天气数据：
- 当前温度：${weather.temp}°C
- 体感温度：${weather.feelsLike}°C
- 天气状况：${weather.condition}
- 风向风力：${weather.windDir} ${weather.windScale}级
- 湿度：${weather.humidity}%
- 气压：${weather.pressure}hPa
- 能见度：${weather.visibility}km

播报要求：
1. 开头用【天气播报 ${currentTime}】标注当前时间
2. 简洁明了地播报主要天气信息
${includeLife ? '3. 包含生活建议' : ''}
${includeClothing ? '4. 包含穿衣建议' : ''}
${includeTravel ? '5. 包含出行建议' : ''}
6. 结尾用"以上就是本次天气播报，感谢收听！"结束

请直接输出播报内容，不要有其他解释。`;

  try {
    const res = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DASHSCOPE_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-v3.2',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    });

    const data = await res.json();
    if (data.choices?.[0]?.message?.content) {
      return data.choices[0].message.content;
    }
  } catch (e) {
    console.error('调用通义千问失败:', e);
  }

  // 降级：返回模板播报
  const now = new Date();
  const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  return `【天气播报 ${time}】

大家好！现在为您播报${city}的天气情况：

当前温度${weather.temp}度，${weather.condition}，体感温度${weather.feelsLike}度。湿度${weather.humidity}%，${weather.windDir}${weather.windScale}级。

${includeLife ? '温度适中，适合进行各类活动。\n' : ''}${includeClothing ? '建议根据温度适当增减衣物。\n' : ''}${includeTravel ? '天气状况良好，适合出行。\n' : ''}
以上就是本次天气播报，感谢收听！`;
}

// 模拟天气数据（当 API 不可用时）
function getMockWeather(): WeatherData {
  return {
    temp: '22',
    feelsLike: '25',
    condition: '晴',
    windDir: '东南风',
    windScale: '3',
    humidity: '65',
    pressure: '1013',
    visibility: '10',
    updateTime: new Date().toLocaleString('zh-CN'),
  };
}

weatherApi.get('/weather', async (c) => {
  const city = c.req.query('city') || '北京';
  const style = c.req.query('style') || 'casual';
  const options = c.req.query('options') || 'life';

  let weather: WeatherData | null = null;

  // 尝试获取真实天气数据
  if (QWEATHER_KEY !== 'YOUR_QWEATHER_KEY') {
    const cityId = await getCityId(city);
    if (cityId) {
      weather = await getWeather(cityId);
    }
  }

  // 使用模拟数据
  if (!weather) {
    weather = getMockWeather();
  }

  // 生成 AI 播报
  const broadcast = await generateBroadcast(city, weather, style, options);

  return c.json({
    city,
    weather,
    broadcast,
  });
});

export { weatherApi };
