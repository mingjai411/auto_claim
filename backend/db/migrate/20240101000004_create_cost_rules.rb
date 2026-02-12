class CreateCostRules < ActiveRecord::Migration[7.1]
  def change
    create_table :cost_rules do |t|
      t.string :car_part, null: false
      t.string :damage_type, null: false
      t.decimal :base_cost, precision: 10, scale: 2, null: false
      t.timestamps
    end
    add_index :cost_rules, [:car_part, :damage_type], unique: true
  end
end
