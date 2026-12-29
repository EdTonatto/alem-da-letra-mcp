import test from "node:test";
import assert from "node:assert/strict";
import {validateVoiceDirection} from "./src/core.js";
import fs from "node:fs";
const phrase = (text,extra={})=>({text,emotion:"curiosidade",speed:1.08,expressiveness:.85,pitch_shift:0,pitch_variance:1.3,pause_after_ms:100,tag:null,...extra});
test("voice direction is optional and matches every spoken word",()=>{
 const rows=[phrase("Olá!"),phrase("Tudo bem?")];
 assert.doesNotThrow(()=>validateVoiceDirection({narration:"Olá!\n\nTudo bem?",voice_direction:rows},"meaning"));
 assert.doesNotThrow(()=>validateVoiceDirection({narration:"Legado"},"meaning"));
 assert.throws(()=>validateVoiceDirection({narration:"Olá!",voice_direction:[phrase("Outra!")]}, "sample"));
 assert.throws(()=>validateVoiceDirection({narration:"Olá!",voice_direction:[phrase("Olá!",{speed:8})]}, "meaning"));
 assert.throws(()=>validateVoiceDirection({narration:"Olá!",voice_direction:[]},"meaning"));
});
test("quiz uses only answer and outro; rankings are silent",()=>{
 assert.doesNotThrow(()=>validateVoiceDirection({kit:{questions:[{answer_voice:"Sim!"}],outro:"Até mais!"},voice_direction:[phrase("Sim!"),phrase("Até mais!")]},"quiz"));
 assert.doesNotThrow(()=>validateVoiceDirection({voice_direction:[]},"ranking"));
 assert.throws(()=>validateVoiceDirection({voice_direction:[phrase("Olá!")]},"ranking"));
});
test("all MCP contracts advertise optional voice direction",()=>{
 const formats=JSON.parse(fs.readFileSync(new URL("./src/skill-formats.json",import.meta.url)));
 for(const {json_schema} of Object.values(formats)){
  assert.ok(json_schema.properties.voice_direction);
  assert.ok(!json_schema.required.includes("voice_direction"));
 }
});
