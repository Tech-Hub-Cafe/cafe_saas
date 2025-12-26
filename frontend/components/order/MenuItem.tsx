'use client';

interface MenuItemProps {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  is_available: boolean;
  onAddToCart: (id: string, name: string, price: number) => void;
}

export default function MenuItem({ 
  id, 
  name, 
  description, 
  price, 
  image_url, 
  is_available,
  onAddToCart 
}: MenuItemProps) {
  return (
    <div className={`menu-item ${!is_available ? 'menu-item-unavailable' : ''}`}>
      {image_url && (
        <div className="menu-item-image">
          <img src={image_url} alt={name} />
        </div>
      )}
      <div className="menu-item-content">
        <div className="menu-item-header">
          <h3 className="menu-item-name">{name}</h3>
          <span className="menu-item-price">${price.toFixed(2)}</span>
        </div>
        {description && (
          <p className="menu-item-description">{description}</p>
        )}
        {is_available ? (
          <button
            onClick={() => onAddToCart(id, name, price)}
            className="menu-item-add-btn"
          >
            Add to Cart
          </button>
        ) : (
          <span className="menu-item-unavailable-text">Unavailable</span>
        )}
      </div>
    </div>
  );
}


