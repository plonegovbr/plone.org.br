import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

test.describe('Example Acceptance Tests', () => {
  test.describe('Visit a page', () => {
    test.beforeEach(async ({ page, request }) => {
      // Given a logged in editor
      await createContent(request, {
        contentType: 'Document',
        contentId: 'document',
        contentTitle: 'Test document',
      });
      await login(page);
    });

    test('As editor I can edit a Page', async ({ page }) => {
      await page.goto('/document');
      await page.goto('/document/edit');
      // The edit form shows the content it loaded
      await expect(page.locator('.documentFirstHeading')).toHaveText(
        'Test document',
      );
      await page.locator('#toolbar-save').click();
      // Saving goes back to the view of the page
      await expect(page).toHaveURL(/\/document$/);
      await expect(page.locator('.documentFirstHeading')).toHaveText(
        'Test document',
      );
    });
  });
});
