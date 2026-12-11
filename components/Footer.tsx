import CurrentYear from "@/components/CurrentYear";
import { event } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__meta">
        <p className="site-footer__event">
          © <CurrentYear initial={new Date().getFullYear()} /> {event.fullName}
        </p>
        <p>
          {event.university}, {event.city}
        </p>
      </div>
    </footer>
  );
}
