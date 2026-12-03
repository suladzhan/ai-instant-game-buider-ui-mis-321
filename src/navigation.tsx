import type { MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import {
  Link as RouterLink, NavLink as RouterNavLink, useLocation, useNavigate, useResolvedPath,
  type LinkProps, type NavLinkProps, type NavigateOptions, type To,
} from 'react-router-dom'

let running: ViewTransition | undefined

function playTransition(update: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  running?.skipTransition()
  const transition = document.startViewTransition(() => flushSync(update))
  running = transition
  const clean = () => { if (running === transition) running = undefined }
  void transition.finished.then(clean, clean)
}

export function useReelNavigate() {
  const navigate = useNavigate()
  return (to: To, options?: NavigateOptions) => playTransition(() => { void navigate(to, options) })
}

type NavigationLink = Pick<LinkProps, 'to' | 'relative' | 'onClick' | 'target' | 'reloadDocument' | 'download' | 'replace' | 'state' | 'preventScrollReset'>

function useLinkClick(props: NavigationLink) {
  const path = useResolvedPath(props.to, { relative: props.relative })
  const current = useLocation()
  const navigate = useReelNavigate()
  return (event: MouseEvent<HTMLAnchorElement>) => {
    props.onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey
      || (props.target && props.target !== '_self') || props.reloadDocument || props.download
      || path.pathname === current.pathname || event.currentTarget.origin !== location.origin) return
    event.preventDefault()
    navigate(props.to, {
      relative: props.relative, replace: props.replace, state: props.state, preventScrollReset: props.preventScrollReset,
    })
  }
}

export function Link(props: LinkProps) {
  const onClick = useLinkClick(props)
  return <RouterLink {...props} onClick={onClick} />
}

export function NavLink(props: NavLinkProps) {
  const onClick = useLinkClick(props)
  return <RouterNavLink {...props} onClick={onClick} />
}
