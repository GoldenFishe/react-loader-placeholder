import { createElement } from 'react'
import Placeholder, { type ReactLoaderPlaceholderProps } from 'react-loader-placeholder'

const props: ReactLoaderPlaceholderProps = {
  loading: true,
  children: [createElement('span'), 'Text', null],
  disableAnimation: false,
  className: 'card',
  color: 'red',
  style: { width: 42 },
}

createElement(Placeholder, props)
// @ts-expect-error loading is required
createElement(Placeholder, { children: 'Text' })
// @ts-expect-error children is required
createElement(Placeholder, { loading: false })
// @ts-expect-error string flags must not be accepted
createElement(Placeholder, { ...props, disableAnimation: 'false' })
