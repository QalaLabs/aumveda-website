export interface ContentSection {
  heading: string
  /** Trusted, static HTML written in this repository. */
  html: string
}

export interface Faq {
  q: string
  a: string
}
