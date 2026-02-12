class CreateDamages < ActiveRecord::Migration[7.1]
  def change
    create_table :damages do |t|
      t.references :assessment, null: false, foreign_key: true
      t.string :damage_type, null: false
      t.string :car_part, null: false
      t.float :severity_score, null: false
      t.float :confidence, null: false
      t.jsonb :bbox_json, default: {}
      t.decimal :estimated_min, precision: 10, scale: 2
      t.decimal :estimated_max, precision: 10, scale: 2
      t.timestamps
    end
  end
end
