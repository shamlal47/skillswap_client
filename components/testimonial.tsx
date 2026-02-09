"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Quote } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const testimonials = [
  {
    id: 1,
    content:
      "SkillSwap helped me learn Python in exchange for teaching Spanish. I never thought I could afford coding lessons, but this platform made it possible!",
    author: "Priya Sharma",
    role: "Computer Science Student",
    college: "MIT Institute",
    avatar: "/indian-female-student.png",
    skillsTraded: "Spanish → Python",
  },
  {
    id: 2,
    content:
      "As a design student, I traded my Figma skills for guitar lessons. The matching system is incredible - found my perfect skill partner within a day!",
    author: "Alex Chen",
    role: "Design Major",
    college: "Stanford University",
    avatar: "/asian-male-student.png",
    skillsTraded: "UI Design → Guitar",
  },
  {
    id: 3,
    content:
      "The video session feature is seamless. I've been teaching data analysis and learning digital marketing. This is the future of peer learning!",
    author: "Sarah Johnson",
    role: "Business Student",
    college: "Harvard Business School",
    avatar: "/smiling-female-student.png",
    skillsTraded: "Data Analysis → Marketing",
  },
  {
    id: 4,
    content:
      "I was skeptical at first, but after 20+ successful trades, I can say this platform genuinely works. My portfolio has grown exponentially!",
    author: "Rahul Patel",
    role: "Engineering Student",
    college: "IIT Delhi",
    avatar: "/indian-male-engineer-student.jpg",
    skillsTraded: "Web Dev → Public Speaking",
  },
]

export function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0)

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Loved by <span className="text-primary glow-text">Students</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Hear from students who have transformed their learning journey
          </p>
        </div>

        <div className="relative max-w-4xl mx-auto">
          {/* Main Testimonial Card */}
          <div className="bg-card border border-border rounded-2xl p-8 sm:p-10 relative overflow-hidden">
            <Quote className="absolute top-6 right-6 h-16 w-16 text-primary/10" />

            <p className="text-lg sm:text-xl text-foreground mb-8 relative z-10 leading-relaxed">
              &ldquo;{testimonials[currentIndex].content}&rdquo;
            </p>

            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12 border-2 border-primary/30">
                  <AvatarImage src={testimonials[currentIndex].avatar || "/placeholder.svg"} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {testimonials[currentIndex].author
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-semibold text-foreground">{testimonials[currentIndex].author}</h4>
                  <p className="text-sm text-muted-foreground">{testimonials[currentIndex].role}</p>
                  <p className="text-xs text-primary">{testimonials[currentIndex].college}</p>
                </div>
              </div>

              <div className="px-4 py-2 rounded-lg bg-primary/10 border border-primary/20">
                <p className="text-xs text-muted-foreground">Skills Traded</p>
                <p className="text-sm font-medium text-primary">{testimonials[currentIndex].skillsTraded}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              variant="outline"
              size="icon"
              onClick={prev}
              className="border-border hover:border-primary hover:bg-primary/10 bg-transparent"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            <div className="flex gap-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentIndex ? "bg-primary w-6" : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                />
              ))}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={next}
              className="border-border hover:border-primary hover:bg-primary/10 bg-transparent"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
