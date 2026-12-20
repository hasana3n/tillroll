// Run against the published static site, including the same subpath as GitHub Pages.
const { chromium } = require('playwright-core');

async function checkStartup() {
    const browser = await chromium.launch({
        executablePath: process.env.CHROME_BIN,
        args: ['--enable-unsafe-swiftshader'],
    });
    try {
        const page = await browser.newPage();
        page.on('pageerror', error => console.error(error));
        page.on('console', message => {
            if (message.type() === 'error') console.error(message.text());
        });
        await page.goto('http://127.0.0.1:4173/tillroll/app/');
        const splash = page.locator('#avalonia-splash');
        await page.locator('#avalonia-splash:is(.splash-error, .splash-close)')
            .waitFor({ state: 'attached', timeout: 90000 });
        if (await splash.evaluate(element => element.classList.contains('splash-error'))) {
            throw new Error(await splash.innerText());
        }
        await page.locator('#out canvas').first().waitFor({ state: 'visible' });
        console.log('Tillroll started and displayed the emulator canvas.');
    } finally {
        await browser.close();
    }
}

checkStartup().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
