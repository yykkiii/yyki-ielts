// SPDX-License-Identifier: GPL-3.0-or-later
importScripts('speakGenerator.js');
self.onmessage=function(e){const {token,text,speed}=e.data;try{const wav=generateSpeech(String(text).slice(0,400),{speed:Number(speed)||145});self.postMessage({token,wav},[wav.buffer]);}catch(err){self.postMessage({token,error:String(err)});}};