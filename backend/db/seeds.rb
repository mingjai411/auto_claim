# Seed cost rules
cost_rules = [
  # Front bumper
  { car_part: "front_bumper", damage_type: "scratch", base_cost: 250 },
  { car_part: "front_bumper", damage_type: "dent", base_cost: 600 },
  { car_part: "front_bumper", damage_type: "crack", base_cost: 900 },
  { car_part: "front_bumper", damage_type: "shatter", base_cost: 1500 },
  { car_part: "front_bumper", damage_type: "paint_damage", base_cost: 400 },

  # Rear bumper
  { car_part: "rear_bumper", damage_type: "scratch", base_cost: 200 },
  { car_part: "rear_bumper", damage_type: "dent", base_cost: 550 },
  { car_part: "rear_bumper", damage_type: "crack", base_cost: 850 },
  { car_part: "rear_bumper", damage_type: "shatter", base_cost: 1400 },
  { car_part: "rear_bumper", damage_type: "paint_damage", base_cost: 350 },

  # Hood
  { car_part: "hood", damage_type: "scratch", base_cost: 300 },
  { car_part: "hood", damage_type: "dent", base_cost: 700 },
  { car_part: "hood", damage_type: "crack", base_cost: 1000 },
  { car_part: "hood", damage_type: "paint_damage", base_cost: 500 },

  # Fender
  { car_part: "fender", damage_type: "scratch", base_cost: 200 },
  { car_part: "fender", damage_type: "dent", base_cost: 500 },
  { car_part: "fender", damage_type: "crack", base_cost: 800 },
  { car_part: "fender", damage_type: "paint_damage", base_cost: 350 },

  # Door
  { car_part: "door", damage_type: "scratch", base_cost: 250 },
  { car_part: "door", damage_type: "dent", base_cost: 600 },
  { car_part: "door", damage_type: "crack", base_cost: 900 },
  { car_part: "door", damage_type: "paint_damage", base_cost: 400 },

  # Windshield
  { car_part: "windshield", damage_type: "crack", base_cost: 500 },
  { car_part: "windshield", damage_type: "shatter", base_cost: 1200 },
  { car_part: "windshield", damage_type: "scratch", base_cost: 150 },

  # Headlight
  { car_part: "headlight", damage_type: "crack", base_cost: 400 },
  { car_part: "headlight", damage_type: "shatter", base_cost: 800 },

  # Taillight
  { car_part: "taillight", damage_type: "crack", base_cost: 350 },
  { car_part: "taillight", damage_type: "shatter", base_cost: 700 },

  # Side mirror
  { car_part: "side_mirror", damage_type: "crack", base_cost: 300 },
  { car_part: "side_mirror", damage_type: "shatter", base_cost: 500 },
  { car_part: "side_mirror", damage_type: "scratch", base_cost: 100 },

  # Quarter panel
  { car_part: "quarter_panel", damage_type: "scratch", base_cost: 300 },
  { car_part: "quarter_panel", damage_type: "dent", base_cost: 800 },
  { car_part: "quarter_panel", damage_type: "crack", base_cost: 1100 },
  { car_part: "quarter_panel", damage_type: "paint_damage", base_cost: 450 },

  # Trunk
  { car_part: "trunk", damage_type: "scratch", base_cost: 250 },
  { car_part: "trunk", damage_type: "dent", base_cost: 600 },
  { car_part: "trunk", damage_type: "paint_damage", base_cost: 400 },

  # Roof
  { car_part: "roof", damage_type: "dent", base_cost: 900 },
  { car_part: "roof", damage_type: "scratch", base_cost: 350 },
  { car_part: "roof", damage_type: "paint_damage", base_cost: 500 },
]

cost_rules.each do |rule|
  CostRule.find_or_create_by!(car_part: rule[:car_part], damage_type: rule[:damage_type]) do |r|
    r.base_cost = rule[:base_cost]
  end
end

puts "Seeded #{CostRule.count} cost rules"

# Create admin user
admin = User.find_or_create_by!(email: "admin@autoclaim.ai") do |u|
  u.password = "admin123"
  u.password_confirmation = "admin123"
  u.name = "Admin"
  u.role = "admin"
end
puts "Admin user: #{admin.email}"

# Create demo user
demo = User.find_or_create_by!(email: "demo@autoclaim.ai") do |u|
  u.password = "demo123"
  u.password_confirmation = "demo123"
  u.name = "Demo User"
  u.role = "user"
end
puts "Demo user: #{demo.email}"
