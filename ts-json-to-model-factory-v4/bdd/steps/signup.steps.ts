import { defineBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { makeUser } from '../../out/factories/user.factory';

const { Given, When, Then } = defineBdd();

Given('I open a simple signup page', async ({ page }) => {
  await page.setContent(`
    <html>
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
});

When('I fill the form using a generated user', async ({ page }) => {
  const user = makeUser();
  await page.fill('#name', String((user as any).name ?? 'Ada Lovelace'));
  await page.fill('#email', String((user as any).email ?? 'ada@example.com'));
  await page.fill('#password', 'super-secure-password');
});

When('I submit the form', async ({ page }) => {
  await page.click('#submit');
});

Then('I see the generated email and password in the output', async ({ page }) => {
  const out = await page.locator('#out').textContent();
  expect(out).toContain('@');
  expect(out).toContain('super-secure');
});
