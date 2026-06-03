import { useMemo, useState } from "react";
import { useGetProducts, useAddToCart, useGetCart, getGetProductsQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ShoppingBag, Plus, ShoppingCart, Package, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { label: "All", value: "all" },
  { label: "Sanitary Pads", value: "pads" },
  { label: "Tampons", value: "tampons" },
  { label: "Menstrual Cups", value: "menstrual-cups" },
  { label: "Pain Relief", value: "pain-relief" },
  { label: "Heating Pads", value: "heating-pads" },
  { label: "Comfort Kits", value: "comfort-kits" },
];

const CATEGORY_ALIASES: Record<string, string[]> = {
  pads: ["pads", "sanitarypads", "sanitary pad", "sanitary pads"],
  tampons: ["tampons"],
  "menstrual-cups": ["menstrualcups", "menstrual cup", "menstrual cups", "cups"],
  "pain-relief": ["painrelief", "pain relief"],
  "heating-pads": ["heatingpads", "heating pad", "heating pads"],
  "comfort-kits": ["comfortkits", "comfort kit", "comfort kits"],
};

const normalizeCategory = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "");

const matchesCategory = (productCategory: string, selectedCategory: string) => {
  if (selectedCategory === "all") return true;
  const normalizedProduct = normalizeCategory(productCategory);
  const aliases = CATEGORY_ALIASES[selectedCategory] ?? [selectedCategory];
  return aliases.some((alias) => normalizedProduct === normalizeCategory(alias));
};

export default function Store() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { data: products, isLoading } = useGetProducts(undefined, { 
    query: { queryKey: getGetProductsQueryKey() } 
  });
  const { data: cart } = useGetCart({ query: { queryKey: getGetCartQueryKey() } });
  const addToCartMutation = useAddToCart();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    return products.filter((product) => matchesCategory(product.category, selectedCategory));
  }, [products, selectedCategory]);

  const handleAddToCart = (productId: number) => {
    addToCartMutation.mutate(
      { data: { productId, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setIsCartOpen(true);
          toast({ title: "Added to cart", description: "Your side cart has opened." });
        },
        onError: () => {
          toast({ title: "Error", description: "Could not add item to cart.", variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      <div className="relative overflow-hidden rounded-[2.25rem] border border-primary/10 bg-gradient-to-br from-background via-card/40 to-primary/5 px-6 py-8 md:px-8">
        <motion.div
          aria-hidden
          className="absolute -top-10 -right-8 h-40 w-40 rounded-full bg-primary/15 blur-3xl"
          animate={{ y: [0, -12, 0], x: [0, 10, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-rose-200/35 blur-3xl"
          animate={{ y: [0, 14, 0], x: [0, -10, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
              <Package className="h-4 w-4" />
              Fresh picks for the cycle journey
            </div>
            <h1 className="mt-4 text-3xl md:text-5xl font-serif font-bold text-foreground flex items-center gap-3">
              <ShoppingBag className="h-8 w-8 text-primary" />
              Period Care Store
            </h1>
            <p className="text-muted-foreground mt-3 text-lg max-w-2xl">
              Curated wellness products for every phase of your cycle, with a side cart that opens the moment you add something new.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            whileHover={{ y: -3 }}
            className="grid grid-cols-2 gap-3 md:min-w-72"
          >
            <div className="rounded-2xl border border-border bg-card/80 p-4 shadow-sm backdrop-blur">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Cart items</p>
              <p className="mt-2 text-2xl font-bold text-foreground">{cart?.items?.length ?? 0}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card/80 p-4 shadow-sm backdrop-blur">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Cart total</p>
              <p className="mt-2 text-2xl font-bold text-primary">₹{cart?.total?.toFixed(0) ?? "0"}</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Categories */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.1 }}
        className="flex flex-wrap gap-2"
      >
        {CATEGORIES.map(category => (
          <button
            key={category.value}
            onClick={() => setSelectedCategory(category.value)}
            className={cn(
              "px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 border",
              selectedCategory === category.value
                ? "bg-primary text-primary-foreground border-primary shadow-md"
                : "bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-primary"
            )}
          >
            {category.label}
          </button>
        ))}
      </motion.div>

      {/* Products Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-[350px] rounded-[2rem]" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-[2rem] border border-border/50">
          <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-serif font-medium text-foreground">No products found</h3>
          <p className="text-muted-foreground mt-2">Try selecting a different category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product, i) => (
            <motion.div 
              key={product.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="h-full"
            >
              <Card className="h-full flex flex-col rounded-[2rem] border-primary/10 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-card/50 backdrop-blur-sm overflow-hidden group">
                {product.imageUrl ? (
                  <div className="h-48 overflow-hidden bg-muted relative">
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    {!product.inStock && (
                      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center">
                        <Badge variant="secondary" className="text-sm">Out of Stock</Badge>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-48 bg-primary/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    <ShoppingBag className="h-12 w-12 text-primary/20" />
                    {!product.inStock && (
                      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center">
                        <Badge variant="secondary" className="text-sm">Out of Stock</Badge>
                      </div>
                    )}
                  </div>
                )}
                
                <CardHeader className="pb-2 flex-none">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <Badge variant="outline" className="bg-background/50 text-[10px] uppercase tracking-wider text-muted-foreground border-primary/20">
                      {product.category}
                    </Badge>
                    <span className="font-bold text-lg text-primary">₹{product.price.toFixed(0)}</span>
                  </div>
                  <CardTitle className="text-lg font-serif line-clamp-1" title={product.name}>{product.name}</CardTitle>
                </CardHeader>
                
                <CardContent className="flex-1">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {product.description}
                  </p>
                </CardContent>
                
                <CardFooter className="pt-0">
                  <Button 
                    className="w-full rounded-xl hover-elevate gap-2" 
                    disabled={!product.inStock || addToCartMutation.isPending}
                    onClick={() => handleAddToCart(product.id)}
                  >
                    <Plus className="h-4 w-4" /> Add to Cart
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md p-0">
          <div className="h-full flex flex-col">
            <SheetHeader className="border-b border-border px-6 py-5 text-left">
              <SheetTitle className="flex items-center gap-2 font-serif text-2xl">
                <ShoppingCart className="h-5 w-5 text-primary" />
                Your Side Cart
              </SheetTitle>
              <SheetDescription>
                Review what you added before heading to checkout.
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart?.items?.length ? (
                cart.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 rounded-2xl border bg-card p-3">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                      {item.product.imageUrl ? (
                        <img src={item.product.imageUrl} alt={item.product.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ShoppingBag className="h-6 w-6 text-muted-foreground/40" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">{item.product.name}</p>
                      <p className="text-sm text-muted-foreground">Qty {item.quantity}</p>
                      <p className="text-sm font-semibold text-primary">₹{(item.product.price * item.quantity).toFixed(0)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex h-60 flex-col items-center justify-center text-center text-muted-foreground">
                  <Package className="h-10 w-10 text-primary/25" />
                  <p className="mt-3 font-medium text-foreground">Your cart is empty</p>
                  <p className="text-sm">Add a product to see it here.</p>
                </div>
              )}
            </div>

            <div className="border-t border-border p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total</span>
                <span className="text-lg font-bold text-primary">₹{cart?.total?.toFixed(0) ?? "0"}</span>
              </div>
              <Button className="w-full rounded-xl h-12 gap-2" onClick={() => setIsCartOpen(false)}>
                Continue Shopping <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
