import { decode } from './decoder.js';

const byId = id => document.getElementById(id);
const query = byId('query');
const byte = byId('byte');
const params = new URLSearchParams(location.search);
if (/^[1-4]$/.test(params.get('q'))) query.value = params.get('q');
if (params.has('byte')) byte.value = params.get('byte').slice(0, 16);

function update() {
    const reply = decode(query.value, byte.value);
    byId('command').textContent = 'Send 10 04 0' + query.value + ' (hex)';
    byId('meaning').textContent = reply?.result ?? 'Enter one hex byte, e.g. 16 or 0x16';
    byId('bits').textContent = reply ? '0x' + reply.hex + ' = ' + reply.binary + ' (binary)' : '';
    byte.setAttribute('aria-invalid', String(!reply));
    byId('share').hidden = !reply;
    if (reply) byId('share').href = '?q=' + query.value + '&byte=' + reply.hex;
}
query.addEventListener('change', update);
byte.addEventListener('input', update);
update();
