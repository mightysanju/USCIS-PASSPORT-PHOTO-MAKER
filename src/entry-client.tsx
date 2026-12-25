import { hydrateRoot } from 'react-dom/client';
import { Studio } from './app/Studio';
import type { Lang } from './site';
import './styles.css';

const root = document.getElementById('root')!;
hydrateRoot(root, <Studio lang={root.dataset.lang as Lang} />);
