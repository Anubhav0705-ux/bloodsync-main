import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import BloodStockCard from "@/components/BloodStockCard";
import { 
  Heart, Users, MapPin, Bell, UserPlus, Droplets, LifeBuoy,
  ArrowRight, Shield, Activity
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import heroImage from "@/assets/hero-blood-donation.jpg";
import { bloodStockData } from "@/services/mockData";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const Home = () => {
  const stats = [
    { icon: Users, label: "Lives Saved", value: "12,547" },
    { icon: Droplets, label: "Units Donated", value: "8,932" },
    { icon: Heart, label: "Active Donors", value: "3,241" },
    { icon: Shield, label: "Partner Hospitals", value: "127" }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Blood donation facility" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/70 to-background/50" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div {...fadeIn} className="max-w-2xl">
            <h1 className="text-4xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              Save Lives.<span className="text-primary block">Donate Blood.</span>Make a Difference.
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Connect with blood banks, hospitals, and donors in real-time. Every donation can save up to three lives.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="group" asChild>
                <Link to="/donate"><Heart className="mr-2 h-5 w-5" fill="currentColor" />Donate Blood<ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" /></Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/request-blood"><LifeBuoy className="mr-2 h-5 w-5" />Request Blood</Link>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <Link to="/inventory"><Activity className="mr-2 h-5 w-5" />Check Availability</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-muted/30" id="how-it-works">
        <div className="container mx-auto px-4">
          <motion.div {...fadeIn} className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Simple steps to join our life-saving community</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: UserPlus, title: "1. Register", desc: "Sign up with your blood type and contact information.", link: "/donate" },
              { icon: Droplets, title: "2. Donate", desc: "Receive notifications when your blood type is needed.", link: "/donor-dashboard" },
              { icon: Heart, title: "3. Save Lives", desc: "Your donation directly helps patients in need.", link: "/dashboard" },
            ].map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}>
                <Link to={step.link}>
                  <Card className="text-center p-8 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer">
                    <CardContent className="pt-6">
                      <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                        <step.icon className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="text-xl font-semibold mb-4">{step.title}</h3>
                      <p className="text-muted-foreground">{step.desc}</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Blood Stock */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">Live Blood Stock Overview</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Real-time availability across our network</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {bloodStockData.map((stock) => <BloodStockCard key={stock.bloodType} {...stock} />)}
          </div>
          <div className="text-center">
            <Button variant="outline" size="lg" asChild>
              <Link to="/inventory"><MapPin className="mr-2 h-5 w-5" />View Full Inventory</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">Our Impact</h2>
            <p className="text-lg text-muted-foreground">Together, we're making a difference</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} className="text-center">
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <stat.icon className="h-8 w-8 text-primary" />
                </div>
                <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready to Save Lives?</h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">Join thousands of donors making a difference.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link to="/donate"><Heart className="mr-2 h-5 w-5" fill="currentColor" />Become a Donor</Link>
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary" asChild>
              <Link to="/request-blood"><Bell className="mr-2 h-5 w-5" />Emergency Request</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
