import { Component } from '@pom/base.page'

export class PlaywrightDocsNavbar extends Component {
  readonly docs = this.component.getByRole('link', { name: 'Docs', exact: true })
  readonly search = this.component.getByRole('button', { name: /search/i })
  readonly githubStars = this.component.locator('.gh-btn, [class*=githubStars]')
}
