import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const Order = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    productUrl: "",
    price: "",
    shippingPrice: "",
    name: "",
    contactType: "whatsapp" as "whatsapp" | "telegram",
    contactValue: "",
    notes: "",
  });

  const calculateTotal = () => {
    const price = parseFloat(formData.price) || 0;
    const shipping = parseFloat(formData.shippingPrice) || 0;
    return (price + shipping).toFixed(2);
  };

  const validateForm = () => {
    if (!formData.productUrl.trim()) {
      toast({ title: "Error", description: "Product URL is required", variant: "destructive" });
      return false;
    }
    
    if (!formData.productUrl.startsWith('http://') && !formData.productUrl.startsWith('https://')) {
      toast({ title: "Error", description: "Please enter a valid URL starting with http:// or https://", variant: "destructive" });
      return false;
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast({ title: "Error", description: "Please enter a valid product price", variant: "destructive" });
      return false;
    }

    if (!formData.name.trim()) {
      toast({ title: "Error", description: "Name is required", variant: "destructive" });
      return false;
    }

    if (!formData.contactValue.trim()) {
      toast({ title: "Error", description: "Contact information is required", variant: "destructive" });
      return false;
    }

    if (formData.contactType === "whatsapp" && !/^\+?[\d\s-()]+$/.test(formData.contactValue)) {
      toast({ title: "Error", description: "Please enter a valid phone number", variant: "destructive" });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);

    try {
      const total = parseFloat(calculateTotal());
      
      // Insert order into database
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          name: formData.name.trim(),
          contact_type: formData.contactType,
          contact_value: formData.contactValue.trim(),
          product_url: formData.productUrl.trim(),
          price: parseFloat(formData.price),
          shipping_price: parseFloat(formData.shippingPrice) || 0,
          total: total,
          notes: formData.notes.trim() || null,
          status: 'new'
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // Send Telegram notification
      try {
        const { error: telegramError } = await supabase.functions.invoke('send-telegram-notification', {
          body: {
            orderId: order.id.toString(),
            name: formData.name,
            contactType: formData.contactType,
            contactValue: formData.contactValue,
            productUrl: formData.productUrl,
            price: parseFloat(formData.price),
            shippingPrice: parseFloat(formData.shippingPrice) || 0,
            total: total,
            timestamp: order.created_at
          }
        });

        if (telegramError) {
          console.error('Telegram notification error:', telegramError);
        }
      } catch (telegramError) {
        console.error('Failed to send Telegram notification:', telegramError);
      }

      toast({ 
        title: "Success!", 
        description: "Your order has been submitted successfully" 
      });
      
      navigate(`/success/${order.id}`, { 
        state: { 
          orderId: order.id, 
          total: total,
          name: formData.name,
          contactType: formData.contactType,
          contactValue: formData.contactValue
        } 
      });
    } catch (error: any) {
      console.error('Order submission error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to submit order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Submit Your Order</CardTitle>
              <CardDescription>
                Fill in the details below to place your product purchase request
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Product URL */}
                <div className="space-y-2">
                  <Label htmlFor="productUrl">Product URL *</Label>
                  <Input
                    id="productUrl"
                    type="url"
                    placeholder="https://example.com/product"
                    value={formData.productUrl}
                    onChange={(e) => setFormData({ ...formData, productUrl: e.target.value })}
                    required
                  />
                </div>

                {/* Price */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="price">Product Price ($) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shippingPrice">Shipping Price ($)</Label>
                    <Input
                      id="shippingPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={formData.shippingPrice}
                      onChange={(e) => setFormData({ ...formData, shippingPrice: e.target.value })}
                    />
                  </div>
                </div>

                {/* Total Display */}
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium text-muted-foreground">Estimated Total</p>
                  <p className="text-2xl font-bold text-primary">${calculateTotal()}</p>
                </div>

                {/* Customer Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">Your Name *</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                {/* Contact Method */}
                <div className="space-y-3">
                  <Label>Contact Method *</Label>
                  <RadioGroup
                    value={formData.contactType}
                    onValueChange={(value: "whatsapp" | "telegram") => 
                      setFormData({ ...formData, contactType: value, contactValue: "" })
                    }
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="whatsapp" id="whatsapp" />
                      <Label htmlFor="whatsapp" className="cursor-pointer">WhatsApp</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="telegram" id="telegram" />
                      <Label htmlFor="telegram" className="cursor-pointer">Telegram</Label>
                    </div>
                  </RadioGroup>

                  <Input
                    type="text"
                    placeholder={formData.contactType === "whatsapp" ? "+213781853934" : "@cloupig"}
                    value={formData.contactValue}
                    onChange={(e) => setFormData({ ...formData, contactValue: e.target.value })}
                    required
                  />
                </div>

                {/* Additional Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any special requirements or instructions..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={4}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Order"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Order;
