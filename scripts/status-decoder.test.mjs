import test from 'node:test';
import assert from 'node:assert/strict';
import { decode } from '../site/esc-pos-status-decoder/decoder.js';

test('the request selects the meaning of bit 2', () => {
    assert.equal(decode('1', '0x16').result, 'Drawer open');
    assert.equal(decode('2', '16').result, 'Cover open');
    assert.equal(decode('2', '76').result, 'Cover open · Paper out · Printer error');
    assert.equal(decode('3', '32').result, 'Unrecoverable error');
    assert.equal(decode('3', '52').result, 'Recoverable error');
});

test('paper sensor pairs, fixed bits and bad input', () => {
    assert.equal(decode('4', '12').result, 'Paper available');
    assert.equal(decode('4', '1e').result, 'Paper near end');
    assert.equal(decode('4', ' 0x7e ').result, 'Paper out');
    assert.equal(decode('4', '7e').binary, '01111110');
    assert.equal(decode('2', '00').valid, false);
    assert.equal(decode('4', '72').valid, false);
    assert.equal(decode('3', '72').valid, false);
    for (const input of ['1', 'xyz', '120', '-1', '1 6', '', '0X1G'])
        assert.equal(decode('1', input), null);
    assert.equal(decode('0', '12'), null);
});

test('accept exactly the bytes produced by the four Tillroll DLE EOT queries', () => {
    const allowed = [
        [0x12, 0x16, 0x1a, 0x1e],
        [0x12, 0x16, 0x1a, 0x1e, 0x32, 0x36, 0x3a, 0x3e,
         0x52, 0x56, 0x5a, 0x5e, 0x72, 0x76, 0x7a, 0x7e],
        [0x12, 0x32, 0x52],
        [0x12, 0x1e, 0x7e]
    ];
    allowed.forEach((list, i) => {
        for (let n = 0; n < 256; n++) {
            const hex = n.toString(16).padStart(2, '0');
            assert.equal(decode(String(i + 1), hex).valid, list.includes(n), 'query ' + (i + 1) + ', ' + hex);
        }
    });
});
