class CostRule < ApplicationRecord
  validates :car_part, :damage_type, :base_cost, presence: true
  validates :base_cost, numericality: { greater_than: 0 }
  validates :car_part, uniqueness: { scope: :damage_type }

  def self.find_cost(car_part, damage_type)
    rule = find_by(car_part: car_part, damage_type: damage_type)
    rule&.base_cost || default_cost(damage_type)
  end

  def self.default_cost(damage_type)
    defaults = {
      "scratch" => 200,
      "dent" => 500,
      "crack" => 800,
      "shatter" => 1200,
      "misalignment" => 600,
      "paint_damage" => 350
    }
    defaults.fetch(damage_type, 400)
  end
end
