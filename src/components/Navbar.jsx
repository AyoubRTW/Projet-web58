import { tr } from "../i18n";
export default function Navbar({
  title, language, onLanguage, user, onLogout, onPassword
}) {
  return <header className="topbar"><div><span className="muted">{tr("Workspace / ")}</span>{tr(title)}</div><div className="topbar-tools"><label className="language-control"><span>{tr("Language")}</span><select aria-label={tr("Language")} value={language} onChange={e=>onLanguage(e.target.value)}><option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option></select></label><div className="profile"><span className="avatar">A</span><div>{user.name}<small>{tr(user.role)} · {user.email}</small></div></div><button className="secondary" onClick={onPassword}>{tr("Change password")}</button><button className="secondary" onClick={onLogout}>{tr("Sign out")}</button></div></header>;
}