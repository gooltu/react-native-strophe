/*global global*/

// Strophe.js core (bosh.js, websocket.js and strophe.roster.js attach
// Strophe.Bosh, Strophe.Websocket and the roster connection plugin onto the
// Strophe object as a side effect of being imported).
import * as Strophe from './core';
import './bosh';
import './websocket';
import './strophe.roster';
import xmldom from 'xmldom';
import base64 from 'base-64';

// React Native has no DOMParser/document/atob/btoa - polyfill them on the
// global object so Strophe's XML handling and base64 (de)coding work.
global.DOMParser = xmldom.DOMParser;
global.document = new DOMParser().parseFromString('<xml></xml>', 'text/xml');
global.atob = base64.decode;
global.btoa = base64.encode;

global.Strophe = Strophe.default.Strophe;
global.$build = Strophe.default.$build;
global.$iq = Strophe.default.$iq;
global.$msg = Strophe.default.$msg;
global.$pres = Strophe.default.$pres;

export { Strophe, $build, $iq, $msg, $pres, SHA1, MD5 } from './core';
export { default } from './core';
