import { createElement } from 'react'
import Library = require('react-loader-placeholder')

const props: Library.ReactLoaderPlaceholderProps = { loading: false, children: null }
createElement(Library.default, props)
// @ts-expect-error loading must be boolean
createElement(Library.default, { ...props, loading: 'true' })
