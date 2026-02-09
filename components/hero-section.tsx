"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles, Users, RefreshCw } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative h-fit pt-72 pb-20 px-4 sm:px-6 lg:px-8">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="w-full h-full flex justify-center items-center mx-auto relative">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          {/* <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm text-primary font-medium">No Money. Just Skills.</span>
          </div> */}

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-foreground mb-6 leading-tight text-balance">
            Trade Skills, <span className="text-primary glow-text">Grow Together</span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto text-pretty">
            Connect with students in your community. Teach what you know, learn what you need. A peer-to-peer skill
            exchange platform that makes learning accessible to everyone.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 glow-box px-8 py-6 text-lg"
            >
              Start Trading Skills
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-border px-8 py-6 text-lg bg-transparent"
            >
              Explore Skills
            </Button>
          </div>

          {/* Feature Pills */}
          {/* <div className="flex flex-wrap justify-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border">
              <Users className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">10,000+ Students</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border">
              <RefreshCw className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">25,000+ Skill Trades</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">500+ Skills Listed</span>
            </div>
          </div> */}
        </div>

        {/* Hero Visual */}
        
      </div>
    </section>
  )
}
