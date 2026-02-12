class Damage < ApplicationRecord
  belongs_to :assessment

  validates :damage_type, :car_part, :severity_score, :confidence, presence: true
  validates :severity_score, :confidence, numericality: { greater_than_or_equal_to: 0, less_than_or_equal_to: 1 }
end
