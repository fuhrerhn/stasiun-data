// Ikon dari Lucide. Hanya ikon yang dipakai yang ikut masuk ke aplikasi.
import {
  ArrowLeft, ArrowRight, Ban, BookOpen, Bookmark, CalendarClock, CalendarDays, ChartNoAxesColumn, Check,
  ChevronLeft, ChevronRight, ChevronsUpDown, CircleAlert, CircleCheck, CircleX, Clock, Cloud, CloudOff,
  CloudUpload, CodeXml, Coffee, Copy, Database, ExternalLink, Eye, EyeOff, FileCodeCorner, FolderOpen, House,
  KeyRound, Keyboard, Lightbulb, LoaderCircle, LogOut, Maximize2, Minimize2, Minus, Moon, Package, Pause, PencilLine,
  Plane, Play, Plus, RotateCcw, Route, Send, Settings2, Shuffle, Sun, SunMoon, Table2, Timer, User, UserPlus, UserRoundPen, X,
} from 'lucide';
import { raw } from '../core/html.js';

const ICONS = {
  'arrow-left': ArrowLeft, 'arrow-right': ArrowRight, ban: Ban, 'book-open': BookOpen, bookmark: Bookmark,
  'calendar-clock': CalendarClock, 'calendar-days': CalendarDays, chart: ChartNoAxesColumn, check: Check,
  'chevron-left': ChevronLeft, 'chevron-right': ChevronRight, 'chevrons-up-down': ChevronsUpDown,
  'circle-alert': CircleAlert, 'circle-check': CircleCheck, 'circle-x': CircleX, clock: Clock, cloud: Cloud,
  'cloud-off': CloudOff, 'cloud-upload': CloudUpload, code: CodeXml, coffee: Coffee, copy: Copy,
  database: Database, 'external-link': ExternalLink, eye: Eye, 'eye-off': EyeOff, file: FileCodeCorner,
  folder: FolderOpen, house: House, key: KeyRound, keyboard: Keyboard, lightbulb: Lightbulb,
  loader: LoaderCircle, 'log-out': LogOut, maximize: Maximize2, minimize: Minimize2, minus: Minus, moon: Moon, package: Package,
  pause: Pause, pencil: PencilLine, plane: Plane, play: Play, plus: Plus, 'rotate-ccw': RotateCcw, route: Route,
  send: Send, settings: Settings2, shuffle: Shuffle, sun: Sun, theme: SunMoon, table: Table2, timer: Timer, user: User,
  'user-plus': UserPlus, 'user-pen': UserRoundPen, x: X,
};

export function icon(name, className = '') {
  const shapes = ICONS[name].map(([tag, attrs]) =>
    `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
  return raw(`<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`);
}
