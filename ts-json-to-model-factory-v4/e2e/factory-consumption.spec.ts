import { test, expect } from '@playwright/test';

test.describe('Using generated factories with Playwright', () => {
  test('fills a signup form using makeUser()', async ({ page }) => {
    await page.setContent(`
      <html lang="en">
        <body>
          <form id="signup">
            <label>Name <input id="name" name="name" /></label><br/>
            <label>Email <input id="email" name="email" type="email" /></label><br/>
            <label>Password <input id="password" name="password" type="password" /></label><br/>
            <button id="submit" type="submit">Sign up</button>
          </form>
          <pre id="out"></pre>
          <script>
            const form = document.getElementById('signup');
            form.addEventListener('submit', (e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(form).entries());
              document.getElementById('out').textContent = JSON.stringify(data, null, 2);
            });
          </script>
        </body>
      </html>
    `);

    // dynamically import the generated JS factory at runtime (note the .js extension)
    const { makeUser } = await import('../out/factories/user.factory.js');

    const user = makeUser();
    await page.fill('#name', String((user as any).name ?? 'Ada Lovelace'));
    await page.fill('#email', String((user as any).email ?? 'ada@example.com'));
    await page.fill('#password', 'super-secure-password');
    await page.click('#submit');
    const out = await page.textContent('#out');
    expect(out).toContain('@');
    expect(out).toContain('super-secure');
  });
});
