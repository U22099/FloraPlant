import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Leaf, Plus, Menu, X } from "lucide-react";

interface NavbarProps {
  onAddPlant?: () => void;
}

export default function Navbar({ onAddPlant }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50 backdrop-blur-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <div className="flex items-center space-x-3 cursor-pointer" data-testid="link-home">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-primary-foreground" />
              </div>
              <h1 className="text-xl font-heading font-semibold text-foreground">PlantCare Pro</h1>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/">
              <a className="text-foreground hover:text-primary transition-colors" data-testid="nav-dashboard">
                Dashboard
              </a>
            </Link>
            <a href="#analysis" className="text-muted-foreground hover:text-primary transition-colors">
              AI Analysis
            </a>
            <a href="#care" className="text-muted-foreground hover:text-primary transition-colors">
              Care Guide
            </a>
          </nav>

          <div className="flex items-center space-x-3">
            <Button 
              onClick={onAddPlant}
              className="hidden sm:flex"
              data-testid="button-add-plant"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Plant
            </Button>
            
            <Button 
              variant="ghost" 
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4">
            <nav className="flex flex-col space-y-3">
              <Link href="/">
                <a className="text-foreground hover:text-primary transition-colors py-2">
                  Dashboard
                </a>
              </Link>
              <a href="#analysis" className="text-muted-foreground hover:text-primary transition-colors py-2">
                AI Analysis
              </a>
              <a href="#care" className="text-muted-foreground hover:text-primary transition-colors py-2">
                Care Guide
              </a>
              <Button 
                onClick={() => {
                  onAddPlant?.();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full mt-4"
                data-testid="button-add-plant-mobile"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Plant
              </Button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
