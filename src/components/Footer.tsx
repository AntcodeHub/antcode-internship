import Link from "next/link";
import { GraduationCap, Github, Twitter, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-surface border-t border-white/5 pt-20 pb-10">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <GraduationCap className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold font-heading tracking-tighter">
                AntCode<span className="text-primary">.</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Bridging the gap between ambitious students and industry leaders through skill-based discovery.
            </p>
            <div className="flex gap-4">
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors"><Twitter size={20} /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors"><Github size={20} /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors"><Linkedin size={20} /></Link>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-6">For Students</h4>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li><Link href="/internships" className="hover:text-primary">Browse Internships</Link></li>
              <li><Link href="/profile" className="hover:text-primary">Skill Passport</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary">Student Dashboard</Link></li>
              <li><Link href="#" className="hover:text-primary">Career Advice</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">For Companies</h4>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li><Link href="/companies" className="hover:text-primary">Post an Internship</Link></li>
              <li><Link href="#" className="hover:text-primary">Hiring Solutions</Link></li>
              <li><Link href="#" className="hover:text-primary">Verify Students</Link></li>
              <li><Link href="#" className="hover:text-primary">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Company</h4>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary">About Us</Link></li>
              <li><Link href="#" className="hover:text-primary">Contact</Link></li>
              <li><Link href="#" className="hover:text-primary">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-primary">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-10 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} AntCode Internship. All rights reserved.</p>
          <div className="flex gap-8">
            <Link href="#" className="hover:text-primary">Privacy</Link>
            <Link href="#" className="hover:text-primary">Terms</Link>
            <Link href="#" className="hover:text-primary">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
