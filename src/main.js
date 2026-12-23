import { bootstrap } from './app.js';
import './styles/base.css';
import './styles/overlays.css';
import './styles/responsive.css';
import './styles/start-screen.css';
import './styles/site-footer.css';
import './styles/terrain.css';

bootstrap().catch((error) => {
  console.error('[萤湾水市] 启动失败：', error);
  const label = document.getElementById('startBtnLabel');
  if (label) label.textContent = '灯火未能点亮，请刷新重试';
});
