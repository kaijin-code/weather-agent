import { Hono } from 'hono';
import { serveStatic } from 'hono/bun';
import { weatherApi } from './api/weather';

const app = new Hono();

// 静态文件
app.use('/static/*', serveStatic({ root: './' }));

// API 路由
app.route('/api', weatherApi);

// 首页
app.get('/', (c) => {
  const error = c.req.query('error');
  return c.html(renderHomePage(error));
});

// 天气播报页
app.get('/weather/report', async (c) => {
  const city = c.req.query('city')?.trim();
  if (!city) {
    return c.redirect('/?error=city_required');
  }
  const style = c.req.query('style') || 'casual';
  const options = c.req.query('options') || 'life';
  return c.html(renderReportPage(city, style, options));
});

function renderHomePage(error?: string) {
  const errorHtml = error === 'city_required' 
    ? '<div class="error-msg">⚠️ 请输入城市名称</div>' 
    : '';
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>pisx AI Agent</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 40px 20px;
    }
    .container { max-width: 800px; margin: 0 auto; }
    h1 {
      text-align: center;
      color: white;
      font-size: 2rem;
      margin-bottom: 30px;
    }
    h1::before { content: '🌤️ '; }
    .card {
      background: white;
      border-radius: 16px;
      padding: 30px;
      margin-bottom: 24px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
    }
    .card-title {
      font-size: 1.2rem;
      font-weight: 600;
      margin-bottom: 20px;
      color: #333;
    }
    .card-title::before { content: '🔍 '; }
    .form-group { margin-bottom: 20px; }
    .form-label {
      display: block;
      font-weight: 500;
      margin-bottom: 8px;
      color: #555;
    }
    .form-label.city::before { content: '📍 '; }
    .form-label.style::before { content: '🎨 '; }
    .form-label.options::before { content: '⚙️ '; }
    input, select {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid #ddd;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s;
    }
    input:focus, select:focus {
      outline: none;
      border-color: #667eea;
    }
    .checkbox-group { display: flex; flex-direction: column; gap: 12px; }
    .checkbox-item {
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
    }
    .checkbox-item input[type="checkbox"] {
      width: 18px;
      height: 18px;
      accent-color: #667eea;
    }
    .btn {
      width: 100%;
      padding: 14px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
    }
    .btn::before { content: '🎙️ '; }
    .error-msg {
      background: #fee2e2;
      color: #dc2626;
      padding: 12px 16px;
      border-radius: 8px;
      margin-bottom: 20px;
      font-weight: 500;
    }
    .features {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }
    .feature-item {
      text-align: center;
      padding: 20px;
    }
    .feature-icon {
      width: 60px;
      height: 60px;
      background: rgba(102, 126, 234, 0.1);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 12px;
      font-size: 1.5rem;
    }
    .feature-text { font-size: 0.9rem; color: #555; }
    @media (max-width: 600px) {
      .features { grid-template-columns: repeat(2, 1fr); }
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>pisx Agent</h1>
    <form class="card" action="/weather/report" method="GET">
      <div class="card-title">查询天气播报</div>
      ${errorHtml}
      <div class="form-group">
        <label class="form-label city">城市名称</label>
        <input type="text" name="city" placeholder="请输入城市名称，如：北京、上海、深圳" required>
      </div>
      <div class="form-group">
        <label class="form-label style">播报风格</label>
        <select name="style">
          <option value="casual">轻松友好</option>
          <option value="formal">正式专业</option>
          <option value="humorous">幽默风趣</option>
          <option value="poetic">诗意文艺</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label options">播报选项</label>
        <div class="checkbox-group">
          <label class="checkbox-item">
            <input type="checkbox" name="options" value="life" checked> 包含生活建议
          </label>
          <label class="checkbox-item">
            <input type="checkbox" name="options" value="clothing"> 包含穿衣建议
          </label>
          <label class="checkbox-item">
            <input type="checkbox" name="options" value="travel"> 包含出行建议
          </label>
        </div>
      </div>
      <button type="submit" class="btn">生成天气播报</button>
    </form>
    <div class="card">
      <div class="card-title" style="margin-bottom: 16px;">⭐ 功能特色</div>
      <div class="features">
        <div class="feature-item">
          <div class="feature-icon">🤖</div>
          <div class="feature-text">AI智能播报</div>
        </div>
        <div class="feature-item">
          <div class="feature-icon">🌡️</div>
          <div class="feature-text">实时天气数据</div>
        </div>
        <div class="feature-item">
          <div class="feature-icon">🎭</div>
          <div class="feature-text">多种播报风格</div>
        </div>
        <div class="feature-item">
          <div class="feature-icon">💡</div>
          <div class="feature-text">智能生活建议</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function renderReportPage(city: string, style: string, options: string) {
  const styleMap: Record<string, string> = {
    casual: '轻松友好', formal: '正式专业', humorous: '幽默风趣', poetic: '诗意文艺'
  };
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>天气播报 - ${city}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 40px 20px;
    }
    .container { max-width: 900px; margin: 0 auto; }
    .card {
      background: white;
      border-radius: 16px;
      padding: 30px;
      margin-bottom: 24px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
    }
    .card-title {
      font-size: 1.3rem;
      font-weight: 600;
      margin-bottom: 20px;
      color: #333;
    }
    .broadcast-content {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 24px;
      line-height: 1.8;
      color: #444;
      min-height: 150px;
    }
    .broadcast-footer {
      display: flex;
      justify-content: space-between;
      margin-top: 20px;
      color: #888;
      font-size: 0.9rem;
    }
    .weather-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 16px;
    }
    .weather-item {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 20px;
      text-align: center;
    }
    .weather-icon { font-size: 1.5rem; margin-bottom: 8px; }
    .weather-label { font-size: 0.85rem; color: #888; margin-bottom: 4px; }
    .weather-value { font-size: 1.1rem; font-weight: 600; color: #333; }
    .loading {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }
    .spinner {
      width: 20px;
      height: 20px;
      border: 2px solid #667eea;
      border-top-color: transparent;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .back-link {
      display: inline-block;
      color: white;
      text-decoration: none;
      margin-bottom: 20px;
      font-size: 0.95rem;
    }
    .back-link:hover { text-decoration: underline; }
    @media (max-width: 768px) {
      .weather-grid { grid-template-columns: repeat(2, 1fr); }
    }
  </style>
</head>
<body>
  <div class="container">
    <a href="/" class="back-link">← 返回首页</a>
    <div class="card">
      <div class="card-title">🎙️ AI天气播报</div>
      <div class="broadcast-content" id="broadcast">
        <div class="loading">
          <div class="spinner"></div>
          <span>正在生成天气播报...</span>
        </div>
      </div>
      <div class="broadcast-footer">
        <span id="cityName">${city}</span>
        <span>播报风格：${styleMap[style] || style}</span>
      </div>
    </div>
    <div class="card">
      <div class="card-title">🌡️ 详细天气信息</div>
      <div class="weather-grid" id="weatherGrid">
        <div class="weather-item">
          <div class="weather-icon">🌡️</div>
          <div class="weather-label">当前温度</div>
          <div class="weather-value" id="temp">--</div>
        </div>
        <div class="weather-item">
          <div class="weather-icon">🤒</div>
          <div class="weather-label">体感温度</div>
          <div class="weather-value" id="feelsLike">--</div>
        </div>
        <div class="weather-item">
          <div class="weather-icon">☀️</div>
          <div class="weather-label">天气状况</div>
          <div class="weather-value" id="condition">--</div>
        </div>
        <div class="weather-item">
          <div class="weather-icon">💨</div>
          <div class="weather-label">风向风力</div>
          <div class="weather-value" id="wind">--</div>
        </div>
        <div class="weather-item">
          <div class="weather-icon">💧</div>
          <div class="weather-label">湿度</div>
          <div class="weather-value" id="humidity">--</div>
        </div>
        <div class="weather-item">
          <div class="weather-icon">📊</div>
          <div class="weather-label">气压</div>
          <div class="weather-value" id="pressure">--</div>
        </div>
        <div class="weather-item">
          <div class="weather-icon">👁️</div>
          <div class="weather-label">能见度</div>
          <div class="weather-value" id="visibility">--</div>
        </div>
        <div class="weather-item">
          <div class="weather-icon">🕐</div>
          <div class="weather-label">更新时间</div>
          <div class="weather-value" id="updateTime">--</div>
        </div>
      </div>
    </div>
  </div>
  <script>
    const city = '${city}';
    const style = '${style}';
    const options = '${options}';
    
    async function loadWeather() {
      try {
        const res = await fetch('/api/weather?city=' + encodeURIComponent(city) + '&style=' + style + '&options=' + options);
        const data = await res.json();
        
        if (data.weather) {
          document.getElementById('temp').textContent = data.weather.temp + '°C';
          document.getElementById('feelsLike').textContent = data.weather.feelsLike + '°C';
          document.getElementById('condition').textContent = data.weather.condition;
          document.getElementById('wind').textContent = data.weather.windDir + ' ' + data.weather.windScale + '级';
          document.getElementById('humidity').textContent = data.weather.humidity + '%';
          document.getElementById('pressure').textContent = data.weather.pressure + 'hPa';
          document.getElementById('visibility').textContent = data.weather.visibility + 'km';
          document.getElementById('updateTime').textContent = data.weather.updateTime;
        }
        
        if (data.broadcast) {
          document.getElementById('broadcast').innerHTML = data.broadcast.replace(/\\n/g, '<br>');
        }
      } catch (err) {
        document.getElementById('broadcast').innerHTML = '获取天气信息失败，请稍后重试';
      }
    }
    
    loadWeather();
  </script>
</body>
</html>`;
}

export default {
  port: 7001,
  fetch: app.fetch,
};
