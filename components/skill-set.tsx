"use client"

import { useState } from "react"
import {
  Code,
  Palette,
  Languages,
  Music,
  Camera,
  Dumbbell,
  BookOpen,
  Briefcase,
  Lightbulb,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const categories = [
  { icon: Code, name: "Programming", count: 156, color: "text-primary" },
  { icon: Palette, name: "Design", count: 89, color: "text-primary" },
  { icon: Languages, name: "Languages", count: 124, color: "text-primary" },
  { icon: Music, name: "Music", count: 67, color: "text-primary" },
  { icon: Camera, name: "Photography", count: 45, color: "text-primary" },
  { icon: Dumbbell, name: "Fitness", count: 38, color: "text-primary" },
  { icon: BookOpen, name: "Academic", count: 201, color: "text-primary" },
  { icon: Briefcase, name: "Business", count: 78, color: "text-primary" },
  { icon: Lightbulb, name: "Creative", count: 92, color: "text-primary" },
]

export function SkillCategoriesSection() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Explore Skill <span className="text-primary glow-text">Categories</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Browse through diverse skill categories and find your perfect learning match
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category, index) => (
            <div
              key={category.name}
              className="group relative p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-300 cursor-pointer"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center transition-all ${hoveredIndex === index ? "bg-primary/20 scale-110" : ""}`}
                  >
                    <category.icon className={`h-6 w-6 ${category.color}`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{category.name}</h3>
                    <p className="text-sm text-muted-foreground">{category.count} skills available</p>
                  </div>
                </div>
                <ChevronRight
                  className={`h-5 w-5 text-muted-foreground transition-all ${hoveredIndex === index ? "text-primary translate-x-1" : ""}`}
                />
              </div>

              {/* Glow effect on hover */}
              {hoveredIndex === index && (
                <div className="absolute inset-0 rounded-xl bg-primary/5 pointer-events-none" />
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Button variant="outline" className="border-border hover:border-primary hover:bg-primary/10 bg-transparent">
            View All Categories
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
