import { formatINR } from "@/lib/billing";
import type { GroupedMenuDish } from "@/lib/menuGrouping";

interface DishCardProps {
  dish: GroupedMenuDish;
}

export function DishCard({ dish }: DishCardProps) {
  const hasMultiplePortions =
    dish.variants.length > 1 || dish.variants[0]?.label !== "Regular";

  return (
    <article className="dish-card">
      <div className="dish-media">
        <img
          src={dish.image || "/images/hero-thali.jpg"}
          alt={dish.name}
          loading="lazy"
        />
        {dish.bestseller && <span className="badge-bestseller">★ Bestseller</span>}
        {dish.jainAvailable && <span className="badge-jain">Jain Option</span>}
      </div>
      <div className="dish-body">
        <div className="dish-top">
          <div className="dish-title-row">
            <span className="veg-mark" title="100% Pure Veg" aria-label="Pure Veg" />
            <h3 className="dish-name">{dish.name}</h3>
          </div>
          {!hasMultiplePortions && (
            <span className="dish-price">{formatINR(dish.variants[0]?.price ?? 0)}</span>
          )}
        </div>

        <p className="dish-desc">{dish.description}</p>

        {hasMultiplePortions && (
          <div className="portion-pills" aria-label="Portion prices">
            {dish.variants.map((v) => (
              <span key={v.id} className="portion-pill">
                <span className="portion-label">{v.label}</span>
                <strong className="portion-price">{formatINR(v.price)}</strong>
              </span>
            ))}
          </div>
        )}

        <div className="dish-cat-tag">{dish.category}</div>
      </div>
    </article>
  );
}
