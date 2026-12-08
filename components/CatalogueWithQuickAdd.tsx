"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart/CartContext";
import type { Category, Product } from "@/lib/types";
import { urlFor } from "@/sanity/lib/image";
import { CatalogueClient } from "./CatalogueClient";
import { SizeSheet } from "./SizeSheet";

export function CatalogueWithQuickAdd({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const { dispatch } = useCart();
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null);

  const addItem = (product: Product, size?: string) => {
    dispatch({
      type: "ADD_ITEM",
      item: {
        productId: product._id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        size,
        imageUrl: urlFor(product.photos[0])
          .width(200)
          .height(200)
          .fit("crop")
          .url(),
      },
    });
  };

  const onQuickAdd = (product: Product) => {
    if (product.sizes && product.sizes.length > 0) {
      setSheetProduct(product);
    } else {
      addItem(product);
    }
  };

  return (
    <>
      <CatalogueClient
        products={products}
        categories={categories}
        onQuickAdd={onQuickAdd}
      />
      {sheetProduct && (
        <SizeSheet
          product={sheetProduct}
          onClose={() => setSheetProduct(null)}
          onSelect={(size) => {
            addItem(sheetProduct, size);
            setSheetProduct(null);
          }}
        />
      )}
    </>
  );
}
