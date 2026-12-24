import { PageBanner } from "./PageBanner";

/** @deprecated Use PageBanner instead. Kept as a compatible wrapper. */
export function PageHero(props: {
  eyebrow: string;
  title: string;
  accentWord?: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <PageBanner
      label={props.eyebrow}
      title={props.title}
      accentWord={props.accentWord}
      intro={props.subtitle}
    >
      {props.children}
    </PageBanner>
  );
}
