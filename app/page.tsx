'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import {
  FaIndustry, FaCogs, FaProjectDiagram, FaShieldAlt,
  FaChevronDown, FaChevronUp, FaPaperPlane, FaComments,
  FaTimes, FaSave, FaRedo, FaEdit, FaTrash, FaPlus,
  FaCheck, FaExclamationTriangle, FaClipboardList,
  FaUsers, FaBuilding, FaMoneyBillWave, FaMapMarkerAlt, FaBoxOpen
} from 'react-icons/fa'

// ============== TYPES ==============

interface Machinery {
  name?: string
  description?: string
  estimated_cost?: string
  priority?: string
}

interface Tool {
  name?: string
  description?: string
  estimated_cost?: string
}

interface FacilityLayout {
  recommended_size?: string
  layout_description?: string
  key_areas?: string[]
}

interface InfrastructureNeed {
  category?: string
  requirements?: string
  estimated_cost?: string
}

interface EquipmentAndInfrastructure {
  required_machinery?: Machinery[]
  recommended_tools?: Tool[]
  facility_layout?: FacilityLayout
  infrastructure_needs?: InfrastructureNeed[]
  total_estimated_budget?: string
  summary?: string
}

interface ProductionStep {
  step_number?: number
  name?: string
  description?: string
  duration_estimate?: string
  key_equipment?: string
}

interface SOP {
  title?: string
  process?: string
  safety_notes?: string
}

interface Role {
  title?: string
  count?: string
  responsibilities?: string
}

interface StaffingPlan {
  total_staff?: string
  roles?: Role[]
  shift_structure?: string
}

interface QualityCheckpoint {
  checkpoint_name?: string
  stage?: string
  criteria?: string
  frequency?: string
}

interface ProductionWorkflow {
  production_steps?: ProductionStep[]
  sops?: SOP[]
  staffing_plan?: StaffingPlan
  quality_checkpoints?: QualityCheckpoint[]
  capacity_estimate?: string
  summary?: string
}

interface Certification {
  name?: string
  issuing_body?: string
  description?: string
  estimated_timeline?: string
  estimated_cost?: string
  status?: string
}

interface PermitLicense {
  name?: string
  level?: string
  description?: string
  estimated_timeline?: string
  estimated_cost?: string
}

interface SafetyStandard {
  standard_name?: string
  description?: string
  requirements?: string
  status?: string
}

interface EnvironmentalRegulation {
  regulation_name?: string
  description?: string
  requirements?: string
  status?: string
}

interface RecommendedCert {
  name?: string
  description?: string
  benefit?: string
  estimated_cost?: string
}

interface ComplianceAndRegulatory {
  required_certifications?: Certification[]
  permits_and_licenses?: PermitLicense[]
  safety_standards?: SafetyStandard[]
  environmental_regulations?: EnvironmentalRegulation[]
  recommended_certifications?: RecommendedCert[]
  summary?: string
}

interface SetupPlanData {
  executive_summary?: string
  equipment_and_infrastructure?: EquipmentAndInfrastructure
  production_workflow?: ProductionWorkflow
  compliance_and_regulatory?: ComplianceAndRegulatory
}

interface FormData {
  industryType: string
  productCategory: string
  productionScale: string
  location: string
  budget: string
}

interface SavedPlan {
  id: string
  formData: FormData
  planData: SetupPlanData
  savedAt: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

// ============== CONSTANTS ==============

const AGENT_ID = '699958d62443fd6bb156f628'

const INDUSTRY_OPTIONS = [
  'Food & Beverage', 'Textiles', 'Electronics', 'Chemical',
  'Automotive', 'Pharmaceuticals', 'Plastics', 'Metalworking',
  'Paper & Packaging', 'Other'
]

const SCALE_OPTIONS = [
  { label: 'Small (1-50 units/day)', value: 'Small (1-50 units/day)' },
  { label: 'Medium (50-500 units/day)', value: 'Medium (50-500 units/day)' },
  { label: 'Large (500+ units/day)', value: 'Large (500+ units/day)' },
]

const BUDGET_OPTIONS = [
  'Under $50,000',
  '$50,000 - $100,000',
  '$100,000 - $500,000',
  '$500,000 - $1,000,000',
  'Over $1,000,000',
  'Not specified',
]

const SAMPLE_PLAN: SetupPlanData = {
  executive_summary: "This comprehensive setup plan outlines the requirements for establishing a small-scale artisanal chocolate manufacturing facility in California. The plan covers equipment procurement, production workflow design, and regulatory compliance to ensure a successful launch within 6-9 months.",
  equipment_and_infrastructure: {
    required_machinery: [
      { name: "Chocolate Tempering Machine", description: "Automatic tempering unit for consistent crystal formation in chocolate", estimated_cost: "$15,000 - $25,000", priority: "Critical" },
      { name: "Conching Machine", description: "For refining chocolate texture and flavor development over 24-72 hours", estimated_cost: "$20,000 - $35,000", priority: "Critical" },
      { name: "Enrobing Line", description: "Automated coating system for dipping centers in chocolate", estimated_cost: "$12,000 - $18,000", priority: "High" },
      { name: "Cooling Tunnel", description: "Temperature-controlled tunnel for proper chocolate setting", estimated_cost: "$8,000 - $15,000", priority: "High" },
    ],
    recommended_tools: [
      { name: "Digital Thermometer Set", description: "Precision temperature measurement for quality control", estimated_cost: "$200 - $500" },
      { name: "Chocolate Mold Kit", description: "Variety of polycarbonate molds for product diversity", estimated_cost: "$500 - $2,000" },
      { name: "Packaging Equipment", description: "Semi-automatic wrapping and boxing machines", estimated_cost: "$3,000 - $8,000" },
    ],
    facility_layout: {
      recommended_size: "2,500 - 4,000 sq ft",
      layout_description: "Open-plan production floor with separate zones for raw material storage, production, cooling, packaging, and shipping. Temperature-controlled environment maintained at 65-70F with 50% relative humidity.",
      key_areas: ["Raw Material Storage", "Bean Processing Area", "Tempering & Molding Zone", "Cooling Room", "Packaging Area", "Quality Control Lab", "Shipping & Receiving Dock"]
    },
    infrastructure_needs: [
      { category: "Electrical", requirements: "3-phase power supply, 200A service minimum", estimated_cost: "$5,000 - $10,000" },
      { category: "Plumbing", requirements: "Hot and cold water supply, floor drains, grease trap", estimated_cost: "$3,000 - $7,000" },
      { category: "HVAC", requirements: "Climate control with temperature and humidity regulation", estimated_cost: "$8,000 - $15,000" },
      { category: "Safety Systems", requirements: "Fire suppression, emergency lighting, ventilation", estimated_cost: "$4,000 - $8,000" },
    ],
    total_estimated_budget: "$85,000 - $155,000",
    summary: "The equipment and infrastructure setup requires careful planning around temperature control and food-grade materials. Priority should be given to tempering and conching equipment as these directly impact product quality."
  },
  production_workflow: {
    production_steps: [
      { step_number: 1, name: "Raw Material Receiving", description: "Inspect and store incoming cocoa beans, sugar, milk powder, and other ingredients", duration_estimate: "1-2 hours", key_equipment: "Scales, Storage Bins" },
      { step_number: 2, name: "Bean Roasting & Winnowing", description: "Roast cocoa beans at 250-300F and separate nibs from shells", duration_estimate: "2-3 hours", key_equipment: "Roaster, Winnower" },
      { step_number: 3, name: "Grinding & Conching", description: "Grind nibs into cocoa liquor and conch for flavor development", duration_estimate: "24-72 hours", key_equipment: "Conching Machine" },
      { step_number: 4, name: "Tempering", description: "Cool and reheat chocolate to form stable crystals for snap and shine", duration_estimate: "1-2 hours", key_equipment: "Tempering Machine" },
      { step_number: 5, name: "Molding & Enrobing", description: "Pour into molds or coat centers using enrobing line", duration_estimate: "2-4 hours", key_equipment: "Molds, Enrobing Line" },
      { step_number: 6, name: "Cooling & Setting", description: "Pass through cooling tunnel for proper crystallization", duration_estimate: "30-60 minutes", key_equipment: "Cooling Tunnel" },
      { step_number: 7, name: "Quality Inspection", description: "Visual inspection, weight check, and taste testing", duration_estimate: "30 minutes", key_equipment: "Scales, Testing Equipment" },
      { step_number: 8, name: "Packaging & Labeling", description: "Wrap, box, and label finished products", duration_estimate: "1-2 hours", key_equipment: "Packaging Equipment" },
    ],
    sops: [
      { title: "Tempering Procedure", process: "1. Melt chocolate to 115F\n2. Cool to 80F while agitating\n3. Reheat to 88-90F for dark chocolate\n4. Test temper on parchment strip\n5. Maintain working temperature", safety_notes: "Use heat-resistant gloves. Ensure all equipment is dry - water causes chocolate to seize." },
      { title: "Cleaning & Sanitation Protocol", process: "1. Dry-clean all equipment after each batch\n2. Sanitize surfaces with food-grade cleaner\n3. Weekly deep clean of all machinery\n4. Monthly pest control inspection", safety_notes: "Never use water on chocolate equipment without full disassembly. Follow MSDS for all cleaning chemicals." },
    ],
    staffing_plan: {
      total_staff: "8-12 employees",
      roles: [
        { title: "Head Chocolatier", count: "1", responsibilities: "Recipe development, quality oversight, production planning" },
        { title: "Production Operator", count: "3-4", responsibilities: "Machine operation, batch processing, production line management" },
        { title: "Quality Control Technician", count: "1", responsibilities: "Testing, inspection, compliance documentation" },
        { title: "Packaging Specialist", count: "2-3", responsibilities: "Product packaging, labeling, inventory management" },
        { title: "Facility Manager", count: "1", responsibilities: "Maintenance, safety compliance, scheduling" },
      ],
      shift_structure: "Single shift operation (6 AM - 2 PM) with potential for evening shift during peak seasons"
    },
    quality_checkpoints: [
      { checkpoint_name: "Incoming Material Check", stage: "Receiving", criteria: "Certificate of analysis, visual inspection, moisture content", frequency: "Every delivery" },
      { checkpoint_name: "Temper Test", stage: "Tempering", criteria: "Crystal structure, snap test, gloss assessment", frequency: "Every batch" },
      { checkpoint_name: "Weight & Dimension Check", stage: "Molding", criteria: "Product weight within 2% tolerance, uniform dimensions", frequency: "Every 30 minutes" },
      { checkpoint_name: "Final Product Audit", stage: "Packaging", criteria: "Appearance, labeling accuracy, shelf life dating", frequency: "Random 10% sampling" },
    ],
    capacity_estimate: "200-500 kg of finished chocolate per day at full operation",
    summary: "The production workflow is designed for artisanal quality at small-batch scale. The 8-step process allows for quality control at multiple stages while maintaining efficient throughput."
  },
  compliance_and_regulatory: {
    required_certifications: [
      { name: "FDA Food Facility Registration", issuing_body: "U.S. Food & Drug Administration", description: "Mandatory registration for all food manufacturing facilities", estimated_timeline: "2-4 weeks", estimated_cost: "Free", status: "Required" },
      { name: "State Food Manufacturing License", issuing_body: "California Dept. of Public Health", description: "State-level license to manufacture food products for sale", estimated_timeline: "4-8 weeks", estimated_cost: "$500 - $1,500", status: "Required" },
      { name: "HACCP Certification", issuing_body: "Accredited HACCP Training Bodies", description: "Hazard Analysis Critical Control Points plan development and certification", estimated_timeline: "6-12 weeks", estimated_cost: "$2,000 - $5,000", status: "Required" },
    ],
    permits_and_licenses: [
      { name: "Business Operating License", level: "City/County", description: "General business license for commercial operations", estimated_timeline: "1-2 weeks", estimated_cost: "$100 - $500" },
      { name: "Health Department Permit", level: "County", description: "Health inspection and ongoing compliance permit", estimated_timeline: "2-6 weeks", estimated_cost: "$200 - $800" },
      { name: "Fire Department Permit", level: "City", description: "Fire safety inspection and certification for manufacturing facility", estimated_timeline: "1-3 weeks", estimated_cost: "$100 - $300" },
    ],
    safety_standards: [
      { standard_name: "OSHA Workplace Safety", description: "Occupational safety standards for manufacturing environments", requirements: "Safety training, PPE provision, hazard communication, emergency procedures", status: "Mandatory" },
      { standard_name: "FDA cGMP (21 CFR Part 110)", description: "Current Good Manufacturing Practices for food processing", requirements: "Personnel hygiene, facility maintenance, process controls, record-keeping", status: "Mandatory" },
    ],
    environmental_regulations: [
      { regulation_name: "Wastewater Discharge", description: "Regulations for disposing of production wastewater", requirements: "Pre-treatment of wastewater, discharge permit, regular monitoring", status: "Required" },
      { regulation_name: "Air Quality Management", description: "Controls for emissions from roasting and processing operations", requirements: "Ventilation systems, odor control, emission monitoring if applicable", status: "Conditional" },
    ],
    recommended_certifications: [
      { name: "Fair Trade Certified", description: "Certification for ethically sourced cocoa beans", benefit: "Consumer trust, premium pricing, market differentiation", estimated_cost: "$2,000 - $5,000 annually" },
      { name: "USDA Organic", description: "Organic certification for products using organic ingredients", benefit: "Access to organic market segment, higher margins", estimated_cost: "$1,500 - $4,000 annually" },
      { name: "SQF Certification", description: "Safe Quality Food certification for food safety management", benefit: "Required by many retailers, demonstrates food safety commitment", estimated_cost: "$3,000 - $8,000" },
    ],
    summary: "Compliance requires FDA registration, state licensing, and HACCP certification as minimum requirements. Additional certifications like Fair Trade and Organic can provide competitive advantages. Budget 3-6 months for full regulatory compliance before production begins."
  }
}

// ============== HELPERS ==============

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getPriorityColor(priority?: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'critical') return 'bg-red-900/50 text-red-300 border-red-700/50'
  if (p === 'high') return 'bg-orange-900/50 text-orange-300 border-orange-700/50'
  if (p === 'medium') return 'bg-yellow-900/50 text-yellow-300 border-yellow-700/50'
  if (p === 'low') return 'bg-green-900/50 text-green-300 border-green-700/50'
  return 'bg-secondary text-secondary-foreground'
}

function getStatusColor(status?: string): string {
  const s = (status ?? '').toLowerCase()
  if (s === 'required' || s === 'mandatory') return 'bg-red-900/50 text-red-300 border-red-700/50'
  if (s === 'recommended') return 'bg-blue-900/50 text-blue-300 border-blue-700/50'
  if (s === 'optional' || s === 'conditional') return 'bg-slate-700/50 text-slate-300 border-slate-600/50'
  return 'bg-secondary text-secondary-foreground'
}

function parseAgentData(rawResult: unknown): SetupPlanData | null {
  let data = rawResult
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      return null
    }
  }
  if (data && typeof data === 'object' && ('executive_summary' in (data as Record<string, unknown>) || 'equipment_and_infrastructure' in (data as Record<string, unknown>))) {
    return data as SetupPlanData
  }
  return null
}

function getChatText(rawResult: unknown): string {
  if (typeof rawResult === 'string') return rawResult
  if (rawResult && typeof rawResult === 'object') {
    const r = rawResult as Record<string, unknown>
    if (typeof r.text === 'string') return r.text
    if (typeof r.message === 'string') return r.message
    if (typeof r.response === 'string') return r.response
    if (typeof r.answer === 'string') return r.answer
    if (typeof r.executive_summary === 'string') return r.executive_summary
  }
  return ''
}

// ============== SUB-COMPONENTS ==============

function CollapsibleSection({ title, icon, defaultOpen, children }: {
  title: string
  icon: React.ReactNode
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen ?? true)
  return (
    <Card className="bg-card border-border shadow-lg">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-secondary/30 transition-colors rounded-xl"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-accent/20 text-accent">
            {icon}
          </div>
          <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        </div>
        {open ? <FaChevronUp className="text-muted-foreground" /> : <FaChevronDown className="text-muted-foreground" />}
      </button>
      {open && (
        <CardContent className="pt-0 px-5 pb-5">
          <Separator className="mb-5" />
          {children}
        </CardContent>
      )}
    </Card>
  )
}

function EquipmentSection({ data }: { data?: EquipmentAndInfrastructure }) {
  if (!data) return <p className="text-muted-foreground text-sm">No equipment data available.</p>

  return (
    <div className="space-y-6">
      {data.summary && (
        <div className="p-4 rounded-xl bg-secondary/50 border border-border">
          {renderMarkdown(data.summary)}
        </div>
      )}

      {Array.isArray(data.required_machinery) && data.required_machinery.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaCogs className="text-accent" /> Required Machinery</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.required_machinery.map((item, i) => (
              <Card key={i} className="bg-secondary/30 border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-semibold text-sm">{item.name ?? 'Unknown'}</h5>
                    {item.priority && <Badge className={cn('text-xs', getPriorityColor(item.priority))}>{item.priority}</Badge>}
                  </div>
                  <p className="text-muted-foreground text-xs mb-2">{item.description ?? ''}</p>
                  {item.estimated_cost && (
                    <div className="flex items-center gap-1 text-xs text-accent">
                      <FaMoneyBillWave />
                      <span>{item.estimated_cost}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(data.recommended_tools) && data.recommended_tools.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaClipboardList className="text-accent" /> Recommended Tools</h4>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tool</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Est. Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recommended_tools.map((tool, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium text-sm">{tool.name ?? ''}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{tool.description ?? ''}</TableCell>
                    <TableCell className="text-sm text-accent">{tool.estimated_cost ?? ''}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {data.facility_layout && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaBuilding className="text-accent" /> Facility Layout</h4>
          <Card className="bg-secondary/30 border-border">
            <CardContent className="p-4 space-y-3">
              {data.facility_layout.recommended_size && (
                <div>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">Recommended Size</span>
                  <p className="text-sm font-medium">{data.facility_layout.recommended_size}</p>
                </div>
              )}
              {data.facility_layout.layout_description && (
                <div>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">Layout</span>
                  <p className="text-sm">{data.facility_layout.layout_description}</p>
                </div>
              )}
              {Array.isArray(data.facility_layout.key_areas) && data.facility_layout.key_areas.length > 0 && (
                <div>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">Key Areas</span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {data.facility_layout.key_areas.map((area, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{area}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {Array.isArray(data.infrastructure_needs) && data.infrastructure_needs.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaBuilding className="text-accent" /> Infrastructure Needs</h4>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Requirements</TableHead>
                  <TableHead>Est. Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.infrastructure_needs.map((need, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium text-sm">{need.category ?? ''}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{need.requirements ?? ''}</TableCell>
                    <TableCell className="text-sm text-accent">{need.estimated_cost ?? ''}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {data.total_estimated_budget && (
        <div className="p-4 rounded-xl bg-accent/10 border border-accent/30 flex items-center gap-3">
          <FaMoneyBillWave className="text-accent text-xl" />
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Total Estimated Budget</span>
            <p className="text-lg font-bold text-accent">{data.total_estimated_budget}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function WorkflowSection({ data }: { data?: ProductionWorkflow }) {
  if (!data) return <p className="text-muted-foreground text-sm">No workflow data available.</p>
  const [expandedSop, setExpandedSop] = useState<number | null>(null)

  return (
    <div className="space-y-6">
      {data.summary && (
        <div className="p-4 rounded-xl bg-secondary/50 border border-border">
          {renderMarkdown(data.summary)}
        </div>
      )}

      {Array.isArray(data.production_steps) && data.production_steps.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaProjectDiagram className="text-accent" /> Production Steps</h4>
          <div className="space-y-3">
            {data.production_steps.map((step, i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                  {step.step_number ?? (i + 1)}
                </div>
                <div className="flex-1 pb-3 border-b border-border last:border-0">
                  <h5 className="font-semibold text-sm">{step.name ?? 'Step'}</h5>
                  <p className="text-muted-foreground text-xs mt-1">{step.description ?? ''}</p>
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                    {step.duration_estimate && <span className="flex items-center gap-1"><FaClipboardList className="text-accent" />{step.duration_estimate}</span>}
                    {step.key_equipment && <span className="flex items-center gap-1"><FaCogs className="text-accent" />{step.key_equipment}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(data.sops) && data.sops.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaClipboardList className="text-accent" /> Standard Operating Procedures</h4>
          <div className="space-y-2">
            {data.sops.map((sop, i) => (
              <Card key={i} className="bg-secondary/30 border-border">
                <button
                  className="w-full text-left p-4 flex items-center justify-between hover:bg-secondary/50 transition-colors rounded-xl"
                  onClick={() => setExpandedSop(expandedSop === i ? null : i)}
                >
                  <span className="font-medium text-sm">{sop.title ?? 'SOP'}</span>
                  {expandedSop === i ? <FaChevronUp className="text-muted-foreground text-xs" /> : <FaChevronDown className="text-muted-foreground text-xs" />}
                </button>
                {expandedSop === i && (
                  <CardContent className="pt-0 px-4 pb-4 space-y-3">
                    <Separator />
                    {sop.process && (
                      <div>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Process</span>
                        {renderMarkdown(sop.process)}
                      </div>
                    )}
                    {sop.safety_notes && (
                      <div className="p-3 rounded-lg bg-yellow-900/20 border border-yellow-700/30">
                        <span className="text-xs text-yellow-400 uppercase tracking-wider flex items-center gap-1"><FaExclamationTriangle /> Safety Notes</span>
                        <p className="text-sm mt-1 text-yellow-200">{sop.safety_notes}</p>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {data.staffing_plan && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaUsers className="text-accent" /> Staffing Plan</h4>
          <Card className="bg-secondary/30 border-border">
            <CardContent className="p-4 space-y-3">
              {data.staffing_plan.total_staff && (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-accent border-accent/50">{data.staffing_plan.total_staff}</Badge>
                  <span className="text-sm text-muted-foreground">total staff</span>
                </div>
              )}
              {data.staffing_plan.shift_structure && (
                <p className="text-sm text-muted-foreground">{data.staffing_plan.shift_structure}</p>
              )}
              {Array.isArray(data.staffing_plan.roles) && data.staffing_plan.roles.length > 0 && (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Role</TableHead>
                        <TableHead>Count</TableHead>
                        <TableHead>Responsibilities</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.staffing_plan.roles.map((role, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium text-sm">{role.title ?? ''}</TableCell>
                          <TableCell className="text-sm">{role.count ?? ''}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{role.responsibilities ?? ''}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {Array.isArray(data.quality_checkpoints) && data.quality_checkpoints.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaCheck className="text-accent" /> Quality Checkpoints</h4>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Checkpoint</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Criteria</TableHead>
                  <TableHead>Frequency</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.quality_checkpoints.map((cp, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium text-sm">{cp.checkpoint_name ?? ''}</TableCell>
                    <TableCell className="text-sm">{cp.stage ?? ''}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{cp.criteria ?? ''}</TableCell>
                    <TableCell className="text-sm">{cp.frequency ?? ''}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {data.capacity_estimate && (
        <div className="p-4 rounded-xl bg-accent/10 border border-accent/30 flex items-center gap-3">
          <FaBoxOpen className="text-accent text-xl" />
          <div>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Capacity Estimate</span>
            <p className="text-sm font-semibold">{data.capacity_estimate}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function ComplianceSection({ data }: { data?: ComplianceAndRegulatory }) {
  if (!data) return <p className="text-muted-foreground text-sm">No compliance data available.</p>

  return (
    <div className="space-y-6">
      {data.summary && (
        <div className="p-4 rounded-xl bg-secondary/50 border border-border">
          {renderMarkdown(data.summary)}
        </div>
      )}

      {Array.isArray(data.required_certifications) && data.required_certifications.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaShieldAlt className="text-accent" /> Required Certifications</h4>
          <div className="space-y-3">
            {data.required_certifications.map((cert, i) => (
              <Card key={i} className="bg-secondary/30 border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-semibold text-sm">{cert.name ?? 'Certification'}</h5>
                    {cert.status && <Badge className={cn('text-xs', getStatusColor(cert.status))}>{cert.status}</Badge>}
                  </div>
                  {cert.issuing_body && <p className="text-xs text-accent mb-1">{cert.issuing_body}</p>}
                  {cert.description && <p className="text-xs text-muted-foreground mb-2">{cert.description}</p>}
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {cert.estimated_timeline && <span>Timeline: {cert.estimated_timeline}</span>}
                    {cert.estimated_cost && <span className="text-accent">Cost: {cert.estimated_cost}</span>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(data.permits_and_licenses) && data.permits_and_licenses.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaClipboardList className="text-accent" /> Permits & Licenses</h4>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Permit/License</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Timeline</TableHead>
                  <TableHead>Est. Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.permits_and_licenses.map((pl, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium text-sm">{pl.name ?? ''}</TableCell>
                    <TableCell className="text-sm"><Badge variant="outline" className="text-xs">{pl.level ?? ''}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{pl.description ?? ''}</TableCell>
                    <TableCell className="text-sm">{pl.estimated_timeline ?? ''}</TableCell>
                    <TableCell className="text-sm text-accent">{pl.estimated_cost ?? ''}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {Array.isArray(data.safety_standards) && data.safety_standards.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaExclamationTriangle className="text-accent" /> Safety Standards</h4>
          <div className="space-y-3">
            {data.safety_standards.map((std, i) => (
              <Card key={i} className="bg-secondary/30 border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-semibold text-sm">{std.standard_name ?? 'Standard'}</h5>
                    {std.status && <Badge className={cn('text-xs', getStatusColor(std.status))}>{std.status}</Badge>}
                  </div>
                  {std.description && <p className="text-xs text-muted-foreground mb-2">{std.description}</p>}
                  {std.requirements && (
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">Requirements</span>
                      <p className="text-xs mt-1">{std.requirements}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(data.environmental_regulations) && data.environmental_regulations.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaBuilding className="text-accent" /> Environmental Regulations</h4>
          <div className="space-y-3">
            {data.environmental_regulations.map((reg, i) => (
              <Card key={i} className="bg-secondary/30 border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-semibold text-sm">{reg.regulation_name ?? 'Regulation'}</h5>
                    {reg.status && <Badge className={cn('text-xs', getStatusColor(reg.status))}>{reg.status}</Badge>}
                  </div>
                  {reg.description && <p className="text-xs text-muted-foreground mb-2">{reg.description}</p>}
                  {reg.requirements && (
                    <div>
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">Requirements</span>
                      <p className="text-xs mt-1">{reg.requirements}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(data.recommended_certifications) && data.recommended_certifications.length > 0 && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2"><FaCheck className="text-accent" /> Recommended Certifications</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.recommended_certifications.map((cert, i) => (
              <Card key={i} className="bg-secondary/30 border-border">
                <CardContent className="p-4">
                  <h5 className="font-semibold text-sm mb-1">{cert.name ?? 'Certification'}</h5>
                  {cert.description && <p className="text-xs text-muted-foreground mb-2">{cert.description}</p>}
                  {cert.benefit && (
                    <div className="mb-2">
                      <span className="text-xs text-accent">Benefit: </span>
                      <span className="text-xs">{cert.benefit}</span>
                    </div>
                  )}
                  {cert.estimated_cost && (
                    <div className="flex items-center gap-1 text-xs text-accent">
                      <FaMoneyBillWave />
                      <span>{cert.estimated_cost}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ChatWidget({ sessionId, activeAgentId, setActiveAgentId }: {
  sessionId: string
  activeAgentId: string | null
  setActiveAgentId: (id: string | null) => void
}) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const sendMessage = useCallback(async () => {
    if (!input.trim() || loading) return
    const userMsg = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMsg, timestamp: new Date().toLocaleTimeString() }])
    setLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(userMsg, AGENT_ID, { session_id: sessionId })
      let assistantText = ''
      if (result.success) {
        const rawResult = result?.response?.result
        const parsed = parseAgentData(rawResult)
        if (parsed) {
          assistantText = parsed.executive_summary ?? 'Plan generated successfully. Check the results view for details.'
        } else {
          assistantText = getChatText(rawResult)
          if (!assistantText && result?.response?.message) {
            assistantText = result.response.message
          }
        }
      } else {
        assistantText = result?.error ?? 'An error occurred. Please try again.'
      }
      if (!assistantText) assistantText = 'Response received. Please check the results view.'
      setMessages(prev => [...prev, { role: 'assistant', content: assistantText, timestamp: new Date().toLocaleTimeString() }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'An error occurred while processing your request.', timestamp: new Date().toLocaleTimeString() }])
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [input, loading, sessionId, setActiveAgentId])

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-accent text-accent-foreground flex items-center justify-center shadow-lg shadow-accent/30 hover:shadow-accent/50 hover:scale-105 transition-all"
          aria-label="Open chat"
        >
          <FaComments className="text-xl" />
        </button>
      )}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] h-[500px] max-h-[calc(100vh-6rem)] bg-card border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-4 bg-secondary/50 border-b border-border">
            <div className="flex items-center gap-2">
              <FaComments className="text-accent" />
              <span className="font-semibold text-sm">Follow-up Chat</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Close chat">
              <FaTimes />
            </button>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <div className="text-center text-muted-foreground text-sm py-8">
                <FaComments className="mx-auto text-3xl mb-3 opacity-30" />
                <p>Ask follow-up questions about your setup plan.</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={cn('max-w-[80%] rounded-xl px-3 py-2 text-sm', msg.role === 'user' ? 'bg-accent text-accent-foreground' : 'bg-secondary/80 text-foreground')}>
                  {renderMarkdown(msg.content)}
                  <p className="text-[10px] opacity-50 mt-1">{msg.timestamp}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-secondary/80 rounded-xl px-4 py-3 text-sm text-muted-foreground flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            )}
          </div>
          <div className="p-3 border-t border-border flex gap-2">
            <Input
              placeholder="Ask a follow-up question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
              disabled={loading}
              className="flex-1 bg-secondary/50 border-border"
            />
            <Button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              size="icon"
              className="bg-accent text-accent-foreground hover:bg-accent/80 shrink-0"
            >
              <FaPaperPlane />
            </Button>
          </div>
        </div>
      )}
    </>
  )
}

// ============== ERROR BOUNDARY ==============

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============== MAIN PAGE ==============

export default function Page() {
  // --- State ---
  const [sessionId, setSessionId] = useState('')
  const [currentView, setCurrentView] = useState<'dashboard' | 'results' | 'saved'>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sampleData, setSampleData] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [planData, setPlanData] = useState<SetupPlanData | null>(null)
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>([])
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [viewingSavedPlan, setViewingSavedPlan] = useState<SavedPlan | null>(null)

  const [formData, setFormData] = useState<FormData>({
    industryType: '',
    productCategory: '',
    productionScale: '',
    location: '',
    budget: 'Not specified',
  })

  // --- Effects ---
  useEffect(() => {
    setSessionId(crypto.randomUUID())
  }, [])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('manufacturing_saved_plans')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setSavedPlans(parsed)
        }
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    if (sampleData) {
      setFormData({
        industryType: 'Food & Beverage',
        productCategory: 'Artisanal Chocolate',
        productionScale: 'Small (1-50 units/day)',
        location: 'California, United States',
        budget: '$100,000 - $500,000',
      })
      setPlanData(SAMPLE_PLAN)
      setCurrentView('results')
    } else {
      setFormData({
        industryType: '',
        productCategory: '',
        productionScale: '',
        location: '',
        budget: 'Not specified',
      })
      setPlanData(null)
      setCurrentView('dashboard')
    }
  }, [sampleData])

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>
    if (loading) {
      setLoadingProgress(0)
      interval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 90) return prev
          return prev + Math.random() * 8
        })
      }, 500)
    } else {
      setLoadingProgress(100)
    }
    return () => { if (interval) clearInterval(interval) }
  }, [loading])

  // --- Handlers ---
  const handleGeneratePlan = useCallback(async () => {
    if (!formData.industryType || !formData.productCategory || !formData.productionScale) {
      setError('Please fill in Industry Type, Product Category, and Production Scale.')
      return
    }
    setError(null)
    setLoading(true)
    setActiveAgentId(AGENT_ID)
    setPlanData(null)

    const message = `Please create a comprehensive manufacturing setup plan for the following:
- Industry Type: ${formData.industryType}
- Product Category: ${formData.productCategory}
- Production Scale: ${formData.productionScale}
- Location/Region: ${formData.location || 'Not specified'}
- Budget Range: ${formData.budget || 'Not specified'}

Please research and provide detailed equipment requirements, production workflow design, and compliance/regulatory guidance.`

    try {
      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })
      if (result.success) {
        const rawResult = result?.response?.result
        const parsed = parseAgentData(rawResult)
        if (parsed) {
          setPlanData(parsed)
          setCurrentView('results')
        } else {
          const fallbackText = getChatText(rawResult) || result?.response?.message || ''
          if (fallbackText) {
            setPlanData({ executive_summary: fallbackText })
            setCurrentView('results')
          } else {
            setError('Received an unexpected response format. Please try again.')
          }
        }
      } else {
        setError(result?.error ?? 'Failed to generate the setup plan. Please try again.')
      }
    } catch {
      setError('A network error occurred. Please check your connection and try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [formData, sessionId])

  const handleSavePlan = useCallback(() => {
    if (!planData) return
    const newPlan: SavedPlan = {
      id: crypto.randomUUID(),
      formData: { ...formData },
      planData: { ...planData },
      savedAt: new Date().toISOString(),
    }
    const updated = [newPlan, ...savedPlans]
    setSavedPlans(updated)
    try {
      localStorage.setItem('manufacturing_saved_plans', JSON.stringify(updated))
    } catch { /* storage full */ }
  }, [planData, formData, savedPlans])

  const handleDeletePlan = useCallback((id: string) => {
    const updated = savedPlans.filter(p => p.id !== id)
    setSavedPlans(updated)
    try {
      localStorage.setItem('manufacturing_saved_plans', JSON.stringify(updated))
    } catch { /* ignore */ }
    if (viewingSavedPlan?.id === id) {
      setViewingSavedPlan(null)
    }
  }, [savedPlans, viewingSavedPlan])

  const handleViewSavedPlan = useCallback((plan: SavedPlan) => {
    setViewingSavedPlan(plan)
    setPlanData(plan.planData)
    setFormData(plan.formData)
    setCurrentView('results')
  }, [])

  const handleEditInputs = useCallback(() => {
    setCurrentView('dashboard')
    setViewingSavedPlan(null)
  }, [])

  const handleRegenerate = useCallback(() => {
    setViewingSavedPlan(null)
    handleGeneratePlan()
  }, [handleGeneratePlan])

  // --- Derived ---
  const displayPlan = planData

  // --- Render ---
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside className={cn(
          'fixed lg:sticky top-0 left-0 h-screen w-64 bg-card border-r border-border z-40 flex flex-col transition-transform duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-64'
        )}>
          <div className="p-5 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                <FaIndustry className="text-accent text-lg" />
              </div>
              <div>
                <h1 className="font-bold text-sm tracking-tight leading-tight">Manufacturing</h1>
                <p className="text-xs text-muted-foreground">Setup Assistant</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            <button
              onClick={() => { setCurrentView('dashboard'); setViewingSavedPlan(null); setSidebarOpen(false) }}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                currentView === 'dashboard' ? 'bg-accent/15 text-accent' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
              )}
            >
              <FaIndustry /> Dashboard
            </button>
            <button
              onClick={() => { setCurrentView('saved'); setSidebarOpen(false) }}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                currentView === 'saved' ? 'bg-accent/15 text-accent' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
              )}
            >
              <FaSave /> Saved Plans
              {savedPlans.length > 0 && (
                <Badge className="ml-auto bg-accent/20 text-accent text-xs border-0">{savedPlans.length}</Badge>
              )}
            </button>
          </nav>

          {/* Agent Info */}
          <div className="p-4 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider font-medium">Agents</p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <span className={cn('w-2 h-2 rounded-full shrink-0', activeAgentId === AGENT_ID ? 'bg-accent animate-pulse' : 'bg-muted-foreground/40')} />
                <span className="text-muted-foreground truncate">Setup Coordinator</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full bg-muted-foreground/40 shrink-0" />
                <span className="text-muted-foreground truncate">Equipment Agent</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full bg-muted-foreground/40 shrink-0" />
                <span className="text-muted-foreground truncate">Workflow Agent</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full bg-muted-foreground/40 shrink-0" />
                <span className="text-muted-foreground truncate">Compliance Agent</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-h-screen flex flex-col">
          {/* Header */}
          <header className="sticky top-0 z-20 bg-card/80 backdrop-blur-lg border-b border-border px-4 lg:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-secondary/50 text-muted-foreground"
                aria-label="Toggle sidebar"
              >
                <FaClipboardList />
              </button>
              <h2 className="font-semibold text-base tracking-tight">
                {currentView === 'dashboard' && 'Setup Plan Builder'}
                {currentView === 'results' && (viewingSavedPlan ? 'Saved Plan' : 'Setup Plan Results')}
                {currentView === 'saved' && 'Saved Plans'}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={sampleData}
                onCheckedChange={setSampleData}
              />
            </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto">
            {/* Loading overlay */}
            {loading && (
              <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center space-y-6 max-w-sm w-full px-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-accent/20 flex items-center justify-center">
                    <FaCogs className="text-accent text-2xl animate-spin" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Researching your industry setup...</h3>
                    <p className="text-sm text-muted-foreground">Our AI agents are analyzing equipment, workflows, and compliance requirements.</p>
                  </div>
                  <Progress value={loadingProgress} className="h-2" />
                  <p className="text-xs text-muted-foreground">This may take a minute. Please wait.</p>
                </div>
              </div>
            )}

            {/* Error display */}
            {error && !loading && (
              <div className="p-4 lg:p-6">
                <Card className="bg-destructive/10 border-destructive/30">
                  <CardContent className="p-4 flex items-start gap-3">
                    <FaExclamationTriangle className="text-destructive mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-destructive">{error}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3 border-destructive/30 text-destructive hover:bg-destructive/10"
                        onClick={() => { setError(null); handleGeneratePlan() }}
                      >
                        <FaRedo className="mr-2" /> Retry
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* DASHBOARD VIEW */}
            {currentView === 'dashboard' && !loading && (
              <div className="p-4 lg:p-6 flex items-start justify-center">
                <Card className="w-full max-w-2xl bg-card border-border shadow-xl">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                        <FaIndustry className="text-accent text-xl" />
                      </div>
                      <div>
                        <CardTitle className="text-xl tracking-tight">Create Setup Plan</CardTitle>
                        <CardDescription>Provide details about your manufacturing project to generate a comprehensive setup plan.</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <FaIndustry className="text-accent text-xs" /> Industry Type <span className="text-destructive">*</span>
                      </Label>
                      <Select value={formData.industryType} onValueChange={(val) => setFormData(prev => ({ ...prev, industryType: val }))}>
                        <SelectTrigger className="bg-secondary/50 border-border">
                          <SelectValue placeholder="Select industry type" />
                        </SelectTrigger>
                        <SelectContent>
                          {INDUSTRY_OPTIONS.map(opt => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <FaBoxOpen className="text-accent text-xs" /> Product Category <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        placeholder="e.g., Artisanal Chocolate, Circuit Boards, Cotton Fabric..."
                        value={formData.productCategory}
                        onChange={(e) => setFormData(prev => ({ ...prev, productCategory: e.target.value }))}
                        className="bg-secondary/50 border-border"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <FaCogs className="text-accent text-xs" /> Production Scale <span className="text-destructive">*</span>
                      </Label>
                      <Select value={formData.productionScale} onValueChange={(val) => setFormData(prev => ({ ...prev, productionScale: val }))}>
                        <SelectTrigger className="bg-secondary/50 border-border">
                          <SelectValue placeholder="Select production scale" />
                        </SelectTrigger>
                        <SelectContent>
                          {SCALE_OPTIONS.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <FaMapMarkerAlt className="text-accent text-xs" /> Location / Region
                      </Label>
                      <Input
                        placeholder="e.g., California, United States"
                        value={formData.location}
                        onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                        className="bg-secondary/50 border-border"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <FaMoneyBillWave className="text-accent text-xs" /> Budget Range
                      </Label>
                      <Select value={formData.budget} onValueChange={(val) => setFormData(prev => ({ ...prev, budget: val }))}>
                        <SelectTrigger className="bg-secondary/50 border-border">
                          <SelectValue placeholder="Select budget range" />
                        </SelectTrigger>
                        <SelectContent>
                          {BUDGET_OPTIONS.map(opt => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {error && (
                      <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-center gap-2">
                        <FaExclamationTriangle /> {error}
                      </div>
                    )}

                    <Button
                      onClick={handleGeneratePlan}
                      disabled={loading || !formData.industryType || !formData.productCategory || !formData.productionScale}
                      className="w-full bg-accent text-accent-foreground hover:bg-accent/80 font-semibold py-5 text-base shadow-lg shadow-accent/20 disabled:opacity-50"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2"><FaCogs className="animate-spin" /> Generating...</span>
                      ) : (
                        <span className="flex items-center gap-2"><FaPlus /> Generate Setup Plan</span>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* RESULTS VIEW */}
            {currentView === 'results' && !loading && displayPlan && (
              <div className="p-4 lg:p-6 max-w-5xl mx-auto space-y-6">
                {/* Executive Summary */}
                {displayPlan.executive_summary && (
                  <Card className="bg-card border-border shadow-lg">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                          <FaClipboardList className="text-accent" />
                        </div>
                        <CardTitle className="text-lg tracking-tight">Executive Summary</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="p-4 rounded-xl bg-secondary/30 border border-border">
                        {renderMarkdown(displayPlan.executive_summary)}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Plan Input Context */}
                <Card className="bg-card border-border shadow-lg">
                  <CardContent className="p-4">
                    <div className="flex flex-wrap gap-3">
                      {formData.industryType && (
                        <Badge variant="outline" className="text-xs gap-1.5"><FaIndustry className="text-accent" />{formData.industryType}</Badge>
                      )}
                      {formData.productCategory && (
                        <Badge variant="outline" className="text-xs gap-1.5"><FaBoxOpen className="text-accent" />{formData.productCategory}</Badge>
                      )}
                      {formData.productionScale && (
                        <Badge variant="outline" className="text-xs gap-1.5"><FaCogs className="text-accent" />{formData.productionScale}</Badge>
                      )}
                      {formData.location && (
                        <Badge variant="outline" className="text-xs gap-1.5"><FaMapMarkerAlt className="text-accent" />{formData.location}</Badge>
                      )}
                      {formData.budget && formData.budget !== 'Not specified' && (
                        <Badge variant="outline" className="text-xs gap-1.5"><FaMoneyBillWave className="text-accent" />{formData.budget}</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Sections */}
                <CollapsibleSection title="Equipment & Infrastructure" icon={<FaCogs />} defaultOpen={true}>
                  <EquipmentSection data={displayPlan.equipment_and_infrastructure} />
                </CollapsibleSection>

                <CollapsibleSection title="Production Workflow" icon={<FaProjectDiagram />} defaultOpen={false}>
                  <WorkflowSection data={displayPlan.production_workflow} />
                </CollapsibleSection>

                <CollapsibleSection title="Compliance & Regulatory" icon={<FaShieldAlt />} defaultOpen={false}>
                  <ComplianceSection data={displayPlan.compliance_and_regulatory} />
                </CollapsibleSection>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 pt-2 pb-8">
                  <Button
                    onClick={handleSavePlan}
                    className="bg-accent text-accent-foreground hover:bg-accent/80 shadow-lg shadow-accent/20"
                  >
                    <FaSave className="mr-2" /> Save Plan
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleEditInputs}
                    className="border-border hover:bg-secondary/50"
                  >
                    <FaEdit className="mr-2" /> Edit Inputs
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleRegenerate}
                    className="border-border hover:bg-secondary/50"
                  >
                    <FaRedo className="mr-2" /> Regenerate
                  </Button>
                </div>
              </div>
            )}

            {/* SAVED PLANS VIEW */}
            {currentView === 'saved' && !loading && (
              <div className="p-4 lg:p-6 max-w-5xl mx-auto">
                {savedPlans.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="w-16 h-16 mx-auto rounded-full bg-secondary/50 flex items-center justify-center mb-4">
                      <FaSave className="text-muted-foreground text-xl" />
                    </div>
                    <h3 className="font-semibold mb-2">No saved plans yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">Generate your first setup plan!</p>
                    <Button
                      onClick={() => setCurrentView('dashboard')}
                      className="bg-accent text-accent-foreground hover:bg-accent/80"
                    >
                      <FaPlus className="mr-2" /> Create New Plan
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {savedPlans.map((plan) => (
                      <Card key={plan.id} className="bg-card border-border shadow-lg hover:shadow-xl transition-shadow cursor-pointer group">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                              <FaIndustry className="text-accent" />
                            </div>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeletePlan(plan.id) }}
                              className="p-1.5 rounded-lg hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                              aria-label="Delete plan"
                            >
                              <FaTrash className="text-xs" />
                            </button>
                          </div>
                          <h4 className="font-semibold text-sm mb-1">{plan.formData.industryType || 'Untitled'}</h4>
                          <p className="text-xs text-muted-foreground mb-3">{plan.formData.productCategory || 'No category'}</p>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {plan.formData.productionScale && (
                              <Badge variant="outline" className="text-[10px]">{plan.formData.productionScale.split(' ')[0]}</Badge>
                            )}
                            {plan.formData.location && (
                              <Badge variant="outline" className="text-[10px]">{plan.formData.location.split(',')[0]}</Badge>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] text-muted-foreground">
                              {new Date(plan.savedAt).toLocaleDateString()}
                            </p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewSavedPlan(plan)}
                              className="text-accent text-xs hover:bg-accent/10"
                            >
                              View Plan
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>

        {/* Chat Widget */}
        <ChatWidget
          sessionId={sessionId}
          activeAgentId={activeAgentId}
          setActiveAgentId={setActiveAgentId}
        />
      </div>
    </ErrorBoundary>
  )
}
