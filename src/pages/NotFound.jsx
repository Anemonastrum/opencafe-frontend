import {useLanguage} from '../context/LanguageContext';
import {Link} from 'react-router-dom';
export default function NotFound(){const {t}=useLanguage();return <main className="p-10"><h1 className="text-2xl font-bold">{t("Page not found")}</h1><Link to="/dashboard" className="text-primary-600 dark:text-primary-300">{t("Back to dashboard")}</Link></main>;}
