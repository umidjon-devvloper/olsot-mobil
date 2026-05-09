import { useMutation, useQueryClient } from '@tanstack/react-query';
import { favoriteApi } from '../services/marketplaceApi';
import { Product } from '../services/types';

type ListShape = { products: Product[]; pagination?: any } | undefined;
type DetailShape = { product: Product; similar: Product[] } | undefined;

interface OptimisticContext {
  snapshots: Array<[readonly unknown[], unknown]>;
}

export const useToggleFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation<{ isFavorite: boolean }, Error, string, OptimisticContext>({
    mutationFn: (productId: string) => favoriteApi.toggleFavorite(productId),

    onMutate: async (productId) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ['products'] }),
        queryClient.cancelQueries({ queryKey: ['favorites'] }),
        queryClient.cancelQueries({ queryKey: ['product'] }),
      ]);

      const snapshots: Array<[readonly unknown[], unknown]> = [];
      const matched = queryClient.getQueriesData({});
      matched.forEach(([key, value]) => {
        const k = key as readonly unknown[];
        if (k[0] === 'products' || k[0] === 'favorites' || k[0] === 'product') {
          snapshots.push([k, value]);
        }
      });

      // Toggle isFavorite in every products-list cache
      queryClient.setQueriesData<ListShape>({ queryKey: ['products'] }, (old) => {
        if (!old?.products) return old;
        return {
          ...old,
          products: old.products.map((p) =>
            p._id === productId ? { ...p, isFavorite: !p.isFavorite } : p
          ),
        };
      });

      // Favorites list: if product is there, remove it (un-favoriting)
      queryClient.setQueriesData<ListShape>({ queryKey: ['favorites'] }, (old) => {
        if (!old?.products) return old;
        const exists = old.products.some((p) => p._id === productId);
        if (!exists) return old;
        return {
          ...old,
          products: old.products.filter((p) => p._id !== productId),
        };
      });

      // Single product detail page
      queryClient.setQueriesData<DetailShape>({ queryKey: ['product'] }, (old) => {
        if (!old?.product) return old;
        if (old.product._id !== productId) {
          // Also flip in similar[] if present
          if (old.similar?.some((p) => p._id === productId)) {
            return {
              ...old,
              similar: old.similar.map((p) =>
                p._id === productId ? { ...p, isFavorite: !p.isFavorite } : p
              ),
            };
          }
          return old;
        }
        return {
          ...old,
          product: { ...old.product, isFavorite: !old.product.isFavorite },
        };
      });

      return { snapshots };
    },

    onError: (_err, _productId, context) => {
      context?.snapshots.forEach(([key, value]) => {
        queryClient.setQueryData(key, value);
      });
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
};
