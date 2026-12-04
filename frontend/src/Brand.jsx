export default function Brand({ link = true }) {
  const logo = <img src="/anni-logo.jpeg" alt="Anni Clothing" width="1254" height="1254" />;
  return link ? <a className="anni-brand" href="#" aria-label="Anni Clothing home">{logo}</a> : <span className="anni-brand">{logo}</span>;
}
