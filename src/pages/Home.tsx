import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Package, ShoppingCart, Bell, CheckCircle } from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="flex-1 bg-gradient-hero">
        <div className="container py-20 md:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl mb-6">
              Your <span className="bg-gradient-primary bg-clip-text text-transparent">Trusted</span> Shopping Partner
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              We make international shopping simple. Submit your product request, and we'll handle everything from purchase to delivery.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/order">
                <Button size="lg" className="w-full sm:w-auto">
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Place an Order
                </Button>
              </Link>
              <Link to="/contact">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Simple, fast, and reliable. Get your products delivered in just a few steps.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto">
            <Card className="border-2 hover:border-primary transition-colors">
              <CardContent className="pt-6">
                <div className="mb-4 rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center">
                  <ShoppingCart className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">1. Submit Request</h3>
                <p className="text-sm text-muted-foreground">
                  Fill out our simple form with the product link and details you want to purchase.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-colors">
              <CardContent className="pt-6">
                <div className="mb-4 rounded-full bg-accent/10 w-12 h-12 flex items-center justify-center">
                  <Bell className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold mb-2">2. Get Confirmation</h3>
                <p className="text-sm text-muted-foreground">
                  We'll review your request and contact you with pricing and timeline details.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-colors">
              <CardContent className="pt-6">
                <div className="mb-4 rounded-full bg-warning/10 w-12 h-12 flex items-center justify-center">
                  <Package className="h-6 w-6 text-warning" />
                </div>
                <h3 className="text-lg font-semibold mb-2">3. We Purchase</h3>
                <p className="text-sm text-muted-foreground">
                  Once confirmed, we'll purchase and prepare your items for shipment.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-colors">
              <CardContent className="pt-6">
                <div className="mb-4 rounded-full bg-success/10 w-12 h-12 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-success" />
                </div>
                <h3 className="text-lg font-semibold mb-2">4. Delivery</h3>
                <p className="text-sm text-muted-foreground">
                  Track your order and receive it at your doorstep safely and securely.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of satisfied customers who trust us with their international purchases.
            </p>
            <Link to="/order">
              <Button size="lg">
                Place Your First Order
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
