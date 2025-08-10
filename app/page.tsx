'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Dumbbell, TrendingUp, Target, Users, CheckCircle, ArrowRight, Zap, Shield, BarChart3 } from 'lucide-react'

export default function Home() {
  const features = [
    {
      icon: <Dumbbell className="w-6 h-6" />,
      title: "Smart Routines",
      description: "Create custom workout routines with detailed exercise tracking and progression notes."
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Progress Analytics", 
      description: "Visualize your strength gains with detailed charts and performance metrics."
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: "Goal Tracking",
      description: "Set targets and monitor your journey to new personal records."
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Volume Tracking",
      description: "Track total volume, frequency, and intensity across all your workouts."
    }
  ]

  const benefits = [
    "Track weights in KG for precise measurements",
    "Log rest times and workout duration", 
    "Copy previous workouts for consistency",
    "Export data for external analysis",
    "Visual progress charts and trends",
    "Personal record tracking"
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-indigo-50 -z-10" />
        <div className="absolute top-20 left-20 w-32 h-32 bg-emerald-200 rounded-full opacity-20 blur-xl" />
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-indigo-200 rounded-full opacity-20 blur-xl" />
        
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="p-3 bg-emerald-500 rounded-xl text-white">
            <Dumbbell className="w-8 h-8" />
          </div>
          <span className="text-2xl font-bold text-gray-900">FitTracker Pro</span>
        </motion.div>

        <motion.h1 
          className="text-6xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 via-emerald-500 to-indigo-600 mb-6"
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          Track. Train. Dominate.
        </motion.h1>

        <motion.p 
          className="text-xl md:text-2xl text-gray-600 max-w-3xl mb-8 leading-relaxed"
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          The most intelligent fitness tracking platform for serious lifters. 
          Monitor progress, analyze performance, and smash your goals with precision tracking.
        </motion.p>

        <motion.div 
          className="flex flex-col sm:flex-row gap-4 mb-12" 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <Link 
            href="/dashboard/logs" 
            className="group flex items-center gap-2 px-8 py-4 bg-emerald-500 text-white rounded-full font-semibold shadow-lg hover:bg-emerald-600 hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
          >
            Start Tracking
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link 
            href="/login" 
            className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-full font-semibold hover:border-emerald-500 hover:text-emerald-600 transition-all duration-200"
          >
            Sign Up Free
          </Link>
        </motion.div>

        <motion.div 
          className="flex items-center gap-6 text-sm text-gray-500"
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span>Secure & Private</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-500" />
            <span>Lightning Fast</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-500" />
            <span>Used by 10k+ Athletes</span>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Everything You Need to Excel
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Professional-grade tools designed for serious athletes and fitness enthusiasts
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="group p-6 rounded-2xl border border-gray-200 hover:border-emerald-200 hover:shadow-lg transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className="inline-flex p-3 bg-emerald-100 text-emerald-600 rounded-xl mb-4 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-gray-50 to-emerald-50">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Why Choose FitTracker Pro?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Built by lifters, for lifters. Every feature is designed to help you track what matters most and achieve your strength goals faster.
              </p>
              
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                  >
                    <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    <span className="text-gray-700">{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              className="relative"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Progress Dashboard</h3>
                    <p className="text-sm text-gray-500">Real-time analytics</p>
                  </div>
                </div>
                
                {/* Mock Chart */}
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Bench Press</span>
                    <span className="font-semibold text-emerald-600">+15kg this month</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full w-3/4 bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"></div>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Squat</span>
                    <span className="font-semibold text-blue-600">+22kg this month</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full w-5/6 bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"></div>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Deadlift</span>
                    <span className="font-semibold text-purple-600">+18kg this month</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full w-4/5 bg-gradient-to-r from-purple-500 to-purple-400 rounded-full"></div>
                  </div>
                </div>
              </div>
              
              {/* Floating Stats */}
              <div className="absolute -top-4 -right-4 bg-white rounded-lg shadow-lg p-4 border border-gray-200">
                <div className="text-center">
                  <div className="text-2xl font-bold text-emerald-600">127</div>
                  <div className="text-xs text-gray-500">Workouts</div>
                </div>
              </div>
              
              <div className="absolute -bottom-4 -left-4 bg-white rounded-lg shadow-lg p-4 border border-gray-200">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">89%</div>
                  <div className="text-xs text-gray-500">Goal Progress</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-emerald-600 to-indigo-600">
        <motion.div 
          className="max-w-4xl mx-auto text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your Training?
          </h2>
          <p className="text-xl text-emerald-100 mb-8 max-w-2xl mx-auto">
            Join thousands of athletes who are already using FitTracker Pro to reach their peak performance. All measurements in KG for precision tracking.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/dashboard/logs" 
              className="group flex items-center justify-center gap-2 px-8 py-4 bg-white text-emerald-600 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
            >
              Start Your Journey
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              href="/dashboard/records" 
              className="px-8 py-4 border-2 border-white text-white rounded-full font-semibold hover:bg-white hover:text-emerald-600 transition-all duration-200"
            >
              View Demo
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-500 rounded-lg">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <span className="text-xl font-bold">FitTracker Pro</span>
              </div>
              <p className="text-gray-400 mb-4">
                The ultimate fitness tracking platform for serious athletes and fitness enthusiasts.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Workout Logging</li>
                <li>Progress Analytics</li>
                <li>Routine Builder</li>
                <li>Data Export</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 FitTracker Pro. All rights reserved. Built for peak performance.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}