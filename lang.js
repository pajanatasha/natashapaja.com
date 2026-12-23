// First visit: open the page in the language of the visitor's country.
// The country comes from the device's time zone, so nothing is sent anywhere.
// A language picked in the menu is remembered and always wins.
(function () {
  if (/^\/(sq|it|de|fr|es|pt|ar)(\/|$)/.test(location.pathname)) return; // already on a translated page
  var known = ['en', 'sq', 'it', 'de', 'fr', 'es', 'pt', 'ar'], pick = null;
  try { pick = localStorage.getItem('lang'); } catch (e) {}
  if (known.indexOf(pick) < 0) pick = null;
  if (!pick) {
    var zones = {
      sq: 'Europe/Tirane',
      it: 'Europe/Rome Europe/San_Marino Europe/Vatican',
      de: 'Europe/Berlin Europe/Busingen Europe/Vienna Europe/Vaduz',
      fr: 'Europe/Paris Europe/Monaco Africa/Dakar Africa/Abidjan Africa/Bamako Africa/Ouagadougou Africa/Niamey Africa/Lome Africa/Porto-Novo Africa/Libreville Africa/Brazzaville Africa/Kinshasa Africa/Lubumbashi Africa/Douala Africa/Bangui Indian/Reunion Indian/Mayotte Indian/Antananarivo America/Martinique America/Guadeloupe America/Cayenne Pacific/Tahiti Pacific/Noumea',
      es: 'Europe/Madrid Africa/Ceuta Atlantic/Canary Africa/Malabo America/Mexico_City America/Cancun America/Merida America/Monterrey America/Chihuahua America/Ciudad_Juarez America/Hermosillo America/Mazatlan America/Tijuana America/Bahia_Banderas America/Matamoros America/Ojinaga America/Bogota America/Lima America/Santiago America/Punta_Arenas America/Coyhaique Pacific/Easter America/Caracas America/Guayaquil Pacific/Galapagos America/La_Paz America/Asuncion America/Montevideo America/Buenos_Aires America/Cordoba America/Guatemala America/El_Salvador America/Tegucigalpa America/Managua America/Costa_Rica America/Panama America/Havana America/Santo_Domingo America/Puerto_Rico',
      pt: 'Europe/Lisbon Atlantic/Madeira Atlantic/Azores America/Sao_Paulo America/Bahia America/Fortaleza America/Recife America/Belem America/Maceio America/Araguaina America/Santarem America/Manaus America/Cuiaba America/Campo_Grande America/Porto_Velho America/Boa_Vista America/Rio_Branco America/Eirunepe America/Noronha Africa/Luanda Africa/Maputo Africa/Bissau Atlantic/Cape_Verde Africa/Sao_Tome',
      ar: 'Asia/Riyadh Asia/Dubai Asia/Qatar Asia/Bahrain Asia/Kuwait Asia/Muscat Asia/Aden Asia/Baghdad Asia/Amman Asia/Beirut Asia/Damascus Asia/Gaza Asia/Hebron Africa/Cairo Africa/Khartoum Africa/Tripoli Africa/Tunis Africa/Algiers Africa/Casablanca Africa/El_Aaiun Africa/Nouakchott'
    };
    var tz = '', mine = [];
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    try { mine = (navigator.languages || [navigator.language || '']).map(function (l) { return l.slice(0, 2).toLowerCase(); }); } catch (e) {}
    var first = function (list) { return mine.filter(function (l) { return list.indexOf(l) > -1; })[0]; };
    for (var k in zones) if ((' ' + zones[k] + ' ').indexOf(' ' + tz + ' ') > -1) pick = k;
    if (tz.indexOf('America/Argentina/') === 0) pick = 'es';
    // Countries that share a zone or speak several languages: let the browser's languages decide
    if (tz === 'Europe/Zurich') pick = first(['de', 'fr', 'it']) || 'de';
    if (tz === 'Europe/Brussels' || tz === 'Europe/Luxembourg') pick = first(['fr', 'de']) || 'fr';
    if (/^Europe\/(Belgrade|Skopje|Podgorica|Pristina)$/.test(tz)) pick = first(['sq']) || 'en';
    if (/^America\/(Toronto|Montreal)$/.test(tz) && mine[0] === 'fr') pick = 'fr';
  }
  if (pick && pick !== 'en') location.replace('/' + pick + location.pathname.replace(/index\.html$/, '') + location.search + location.hash);
})();
