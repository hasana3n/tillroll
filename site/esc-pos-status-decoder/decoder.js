// Mirror src/Tillroll.Core/Emulator/StatusByteBuilder.cs. Each query has its
// own meaning for the same bits. Treat unexpected states as unknown.
const flags = {
    1: [[4, 'Drawer open'], [8, 'Offline']],
    2: [[4, 'Cover open'], [8, 'Feed button pressed'], [32, 'Paper out'], [64, 'Printer error']],
    3: [[32, 'Unrecoverable error'], [64, 'Recoverable error']],
    4: [[12, 'Paper near end'], [96, 'Paper out']]
};
const clear = ['Online, drawer closed', 'No offline cause reported', 'No error reported', 'Paper available'];

export function decode(query, hex) {
    if (!/^[1-4]$/.test(query) || !/^(?:0x)?[0-9a-f]{2}$/i.test(hex.trim())) return null;
    const byte = Number.parseInt(hex, 16);
    const bits = byte ^ 0x12;
    const active = flags[query].filter(([mask]) => (bits & mask) === mask);
    const valid = active.reduce((value, [mask]) => value | mask, 0) === bits
        && !(query === '3' && active.length === 2)
        && !(query === '4' && bits === 0x60);
    let result = active.map(([, label]) => label).join(' · ') || clear[query - 1];
    if (query === '4' && bits === 0x6c) result = 'Paper out';
    if (!valid) result = 'Unexpected reply for this Tillroll query';
    return {
        hex: byte.toString(16).padStart(2, '0').toUpperCase(),
        binary: byte.toString(2).padStart(8, '0'),
        result, valid
    };
}
