import Link from "next/link";
import { Fragment } from "react";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export default function PageBreadcrumb({
  items,
}: {
  items: BreadcrumbItem[];
}) {
  return (
    <nav className="page-breadcrumb" aria-label="Breadcrumb">
      <ol>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <Fragment key={`${item.label}-${index}`}>
              {index > 0 && (
                <li className="page-breadcrumb-sep" aria-hidden="true">
                  /
                </li>
              )}
              <li aria-current={last ? "page" : undefined}>
                {item.href && !last ? (
                  <Link href={item.href}>{item.label}</Link>
                ) : (
                  item.label
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
