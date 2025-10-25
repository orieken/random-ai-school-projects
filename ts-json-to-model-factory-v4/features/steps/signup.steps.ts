import { Given, When, Then, setWorldConstructor, Before, After } from '@cucumber/cucumber';
import { chromium, Browser, Page } from 'playwright';
import { makeUser } from '../../out/factories/user.factory';

class World {
  browser!: Browser;
  page!: Page;
}
setWorldConstructor(World);

Before(async function (this: World) {
  this.browser = await chromium.launch();
  this.page = await this.browser.newPage();
});

After(async function (this: World) {
  await this.page?.close();
  await this.browser?.close();
});

Given('I open a simple signup page', async function (this: World) {
  await this.page.setContent(`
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

When('I fill the form with a generated user', async function (this: World) {
  const user = makeUser();
  await this.page.fill('#name', String((user as any).name ?? 'Ada Lovelace'));
  await this.page.fill('#email', String((user as any).email ?? 'ada@example.com'));
  await this.page.fill('#password', 'super-secure-password');
});

When('I submit the form', async function (this: World) {
  await this.page.click('#submit');
});

Then('I should see the submitted email and password in the output', async function (this: World) {
  const out = await this.page.textContent('#out');
  if (!out) throw new Error('No #out content');
  if (!out.includes('@')) throw new Error('Expected an email-like string');
  if (!out.includes('super-secure')) throw new Error('Expected password substring');
});
