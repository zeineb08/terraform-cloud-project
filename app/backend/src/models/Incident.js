
import { DataTypes } from 'sequelize'
import { sequelize } from '../config/database.js'

const Incident = sequelize.define(
  'Incident',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    incidentNumber: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
      field: 'incident_number',
    },

    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    category: {
      type: DataTypes.ENUM(
        'IT Support',
        'Application',
        'AWS Infrastructure',
        'Database',
        'Network',
        'Deployment',
        'Hardware',
        'Access'
      ),
      allowNull: false,
    },

    priority: {
      type: DataTypes.ENUM('Low', 'Medium', 'High', 'Critical'),
      allowNull: false,
      defaultValue: 'Medium',
    },

    status: {
      type: DataTypes.ENUM('Open', 'In Progress', 'Resolved', 'Closed'),
      allowNull: false,
      defaultValue: 'Open',
    },

    reporterId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'reporter_id',
    },

    assignedTo: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'assigned_to',
    },

    resourceType: {
      type: DataTypes.ENUM(
        'Other',
        'EC2',
        'ALB',
        'RDS',
        'Application',
        'Network'
      ),
      allowNull: false,
      defaultValue: 'Other',
      field: 'resource_type',
    },

    resourceId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'resource_id',
    },

    resolutionNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'resolution_notes',
    },
  },
  {
    tableName: 'incidents',
    timestamps: true,
    underscored: true,
  }
)

export default Incident
