'use strict';
// Single source for the version string: package.json (copied by both installers).
let VERSION='0.0.0';
try{VERSION=require('../package.json').version||VERSION}catch{}
function userAgent(purpose){return 'GuestAIBridge/'+VERSION+(purpose?' ('+purpose+')':'')}
module.exports={VERSION,userAgent};
