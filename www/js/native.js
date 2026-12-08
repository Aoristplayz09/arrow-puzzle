// Android only (Capacitor): the hardware Back button acts like the in-app Home and tab buttons.
(function () {
  const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (!App) return;
  App.addListener('backButton', function () {
    if (document.querySelector('.adov')) return; // an ad is playing
    if (!document.getElementById('gameHost').hidden) {
      const f = document.querySelector('#gameFrame iframe');
      try { f.contentWindow.document.getElementById('home').click(); } catch (e) { GameHost.close(); }
      return;
    }
    if (document.querySelector('.tabbar__tab[data-tab="daily"].is-active')) { TabBar.select('main'); return; }
    App.exitApp();
  });
})();
