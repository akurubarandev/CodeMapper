import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { AppState, DataState, EditorState, VisualizationState, SupportedFormat } from '@/types';

interface DataStore extends AppState {
  // Actions
  setRawData: (data: string) => void;
  setFormat: (format: SupportedFormat) => void;
  setParsedData: (data: any) => void;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
  updateEditor: (updates: Partial<EditorState>) => void;
  updateVisualization: (updates: Partial<VisualizationState>) => void;
  undo: () => void;
  redo: () => void;
  clearHistory: () => void;
  reset: () => void;
}

const initialDataState: DataState = {
  rawData: '{\n  "company": {\n    "name": "TechCorp Solutions",\n    "founded": 2018,\n    "headquarters": {\n      "address": "123 Innovation Drive",\n      "city": "San Francisco",\n      "state": "CA",\n      "zipCode": "94105",\n      "country": "USA"\n    },\n    "departments": [\n      {\n        "name": "Engineering",\n        "head": "Sarah Johnson",\n        "teamSize": 25,\n        "technologies": ["React", "Node.js", "Python", "AWS"],\n        "budget": 500000,\n        "active": true\n      },\n      {\n        "name": "Marketing",\n        "head": "Mike Chen",\n        "teamSize": 12,\n        "technologies": ["Analytics", "SEO", "Social Media"],\n        "budget": 200000,\n        "active": true\n      },\n      {\n        "name": "Sales",\n        "head": "Emily Rodriguez",\n        "teamSize": 18,\n        "technologies": ["CRM", "Lead Generation"],\n        "budget": 300000,\n        "active": true\n      }\n    ],\n    "revenue": {\n      "2023": 2500000,\n      "2022": 1800000,\n      "2021": 1200000\n    },\n    "clients": [\n      {\n        "id": "C001",\n        "name": "Global Enterprises",\n        "industry": "Finance",\n        "contractValue": 500000,\n        "startDate": "2023-01-15",\n        "status": "active"\n      },\n      {\n        "id": "C002",\n        "name": "StartupXYZ",\n        "industry": "Technology",\n        "contractValue": 150000,\n        "startDate": "2023-06-01",\n        "status": "active"\n      }\n    ],\n    "features": {\n      "ai": true,\n      "cloud": true,\n      "mobile": true,\n      "analytics": true\n    }\n  }\n}',
  parsedData: {
    company: {
      name: "TechCorp Solutions",
      founded: 2018,
      headquarters: {
        address: "123 Innovation Drive",
        city: "San Francisco",
        state: "CA",
        zipCode: "94105",
        country: "USA"
      },
      departments: [
        {
          name: "Engineering",
          head: "Sarah Johnson",
          teamSize: 25,
          technologies: ["React", "Node.js", "Python", "AWS"],
          budget: 500000,
          active: true
        },
        {
          name: "Marketing",
          head: "Mike Chen",
          teamSize: 12,
          technologies: ["Analytics", "SEO", "Social Media"],
          budget: 200000,
          active: true
        },
        {
          name: "Sales",
          head: "Emily Rodriguez",
          teamSize: 18,
          technologies: ["CRM", "Lead Generation"],
          budget: 300000,
          active: true
        }
      ],
      revenue: {
        "2023": 2500000,
        "2022": 1800000,
        "2021": 1200000
      },
      clients: [
        {
          id: "C001",
          name: "Global Enterprises",
          industry: "Finance",
          contractValue: 500000,
          startDate: "2023-01-15",
          status: "active"
        },
        {
          id: "C002",
          name: "StartupXYZ",
          industry: "Technology",
          contractValue: 150000,
          startDate: "2023-06-01",
          status: "active"
        }
      ],
      features: {
        ai: true,
        cloud: true,
        mobile: true,
        analytics: true
      }
    }
  },
  format: 'json',
  isValid: true,
  error: null,
  lastModified: Date.now(),
};

const initialEditorState: EditorState = {
  content: initialDataState.rawData,
  language: 'json',
  theme: 'light',
  fontSize: 14,
  wordWrap: true,
  minimap: false,
};

const initialVisualizationState: VisualizationState = {
  type: 'tree',
  layout: 'horizontal',
  showLabels: true,
  nodeSize: 'medium',
  edgeStyle: 'curved',
};

export const useDataStore = create<DataStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        data: initialDataState,
        editor: initialEditorState,
        visualization: initialVisualizationState,
        isLoading: false,
        history: [initialDataState],
        historyIndex: 0,

        // Actions
        setRawData: (rawData: string) => {
          const currentState = get();
          const newDataState: DataState = {
            ...currentState.data,
            rawData,
            lastModified: Date.now(),
          };

          // Add to history if data changed
          if (rawData !== currentState.data.rawData) {
            const newHistory = currentState.history.slice(0, currentState.historyIndex + 1);
            newHistory.push(newDataState);
            
            set({
              data: newDataState,
              editor: { ...currentState.editor, content: rawData },
              history: newHistory,
              historyIndex: newHistory.length - 1,
            });
          } else {
            set({ data: newDataState });
          }
        },

        setFormat: (format: SupportedFormat) => {
          const currentState = get();
          
          // Get default content for the new format
          const getDefaultContent = (format: SupportedFormat): string => {
            switch (format) {
              case 'json':
                return '{\n  "company": {\n    "name": "TechCorp Solutions",\n    "founded": 2018,\n    "headquarters": {\n      "address": "123 Innovation Drive",\n      "city": "San Francisco",\n      "state": "CA",\n      "zipCode": "94105",\n      "country": "USA"\n    },\n    "departments": [\n      {\n        "name": "Engineering",\n        "head": "Sarah Johnson",\n        "teamSize": 25,\n        "technologies": ["React", "Node.js", "Python", "AWS"],\n        "budget": 500000,\n        "active": true\n      },\n      {\n        "name": "Marketing",\n        "head": "Mike Chen",\n        "teamSize": 12,\n        "technologies": ["Analytics", "SEO", "Social Media"],\n        "budget": 200000,\n        "active": true\n      }\n    ],\n    "revenue": {\n      "2023": 2500000,\n      "2022": 1800000,\n      "2021": 1200000\n    },\n    "clients": [\n      {\n        "id": "C001",\n        "name": "Global Enterprises",\n        "industry": "Finance",\n        "contractValue": 500000,\n        "startDate": "2023-01-15",\n        "status": "active"\n      }\n    ],\n    "features": {\n      "ai": true,\n      "cloud": true,\n      "mobile": true,\n      "analytics": true\n    }\n  }\n}';
              case 'yaml':
                return 'company:\n  name: "TechCorp Solutions"\n  founded: 2018\n  headquarters:\n    address: "123 Innovation Drive"\n    city: "San Francisco"\n    state: "CA"\n    zipCode: "94105"\n    country: "USA"\n  departments:\n    - name: "Engineering"\n      head: "Sarah Johnson"\n      teamSize: 25\n      technologies:\n        - "React"\n        - "Node.js"\n        - "Python"\n        - "AWS"\n      budget: 500000\n      active: true\n    - name: "Marketing"\n      head: "Mike Chen"\n      teamSize: 12\n      technologies:\n        - "Analytics"\n        - "SEO"\n        - "Social Media"\n      budget: 200000\n      active: true\n  revenue:\n    "2023": 2500000\n    "2022": 1800000\n    "2021": 1200000\n  clients:\n    - id: "C001"\n      name: "Global Enterprises"\n      industry: "Finance"\n      contractValue: 500000\n      startDate: "2023-01-15"\n      status: "active"\n  features:\n    ai: true\n    cloud: true\n    mobile: true\n    analytics: true';
              case 'xml':
                return '<?xml version="1.0" encoding="UTF-8"?>\n<company>\n  <name>TechCorp Solutions</name>\n  <founded>2018</founded>\n  <headquarters>\n    <address>123 Innovation Drive</address>\n    <city>San Francisco</city>\n    <state>CA</state>\n    <zipCode>94105</zipCode>\n    <country>USA</country>\n  </headquarters>\n  <departments>\n    <department>\n      <name>Engineering</name>\n      <head>Sarah Johnson</head>\n      <teamSize>25</teamSize>\n      <technologies>\n        <technology>React</technology>\n        <technology>Node.js</technology>\n        <technology>Python</technology>\n        <technology>AWS</technology>\n      </technologies>\n      <budget>500000</budget>\n      <active>true</active>\n    </department>\n    <department>\n      <name>Marketing</name>\n      <head>Mike Chen</head>\n      <teamSize>12</teamSize>\n      <technologies>\n        <technology>Analytics</technology>\n        <technology>SEO</technology>\n        <technology>Social Media</technology>\n      </technologies>\n      <budget>200000</budget>\n      <active>true</active>\n    </department>\n  </departments>\n  <revenue>\n    <year value="2023">2500000</year>\n    <year value="2022">1800000</year>\n    <year value="2021">1200000</year>\n  </revenue>\n  <clients>\n    <client>\n      <id>C001</id>\n      <name>Global Enterprises</name>\n      <industry>Finance</industry>\n      <contractValue>500000</contractValue>\n      <startDate>2023-01-15</startDate>\n      <status>active</status>\n    </client>\n  </clients>\n  <features>\n    <ai>true</ai>\n    <cloud>true</cloud>\n    <mobile>true</mobile>\n    <analytics>true</analytics>\n  </features>\n</company>';
              case 'csv':
                return 'department,name,head,teamSize,technologies,budget,active\nEngineering,Sarah Johnson,25,"React,Node.js,Python,AWS",500000,true\nMarketing,Mike Chen,12,"Analytics,SEO,Social Media",200000,true\nSales,Emily Rodriguez,18,"CRM,Lead Generation",300000,true\n\nclient_id,client_name,industry,contract_value,start_date,status\nC001,Global Enterprises,Finance,500000,2023-01-15,active\nC002,StartupXYZ,Technology,150000,2023-06-01,active\n\nyear,revenue\n2023,2500000\n2022,1800000\n2021,1200000';
              case 'toml':
                return '[company]\nname = "TechCorp Solutions"\nfounded = 2018\n\n[company.headquarters]\naddress = "123 Innovation Drive"\ncity = "San Francisco"\nstate = "CA"\nzipCode = "94105"\ncountry = "USA"\n\n[[company.departments]]\nname = "Engineering"\nhead = "Sarah Johnson"\nteamSize = 25\ntechnologies = ["React", "Node.js", "Python", "AWS"]\nbudget = 500000\nactive = true\n\n[[company.departments]]\nname = "Marketing"\nhead = "Mike Chen"\nteamSize = 12\ntechnologies = ["Analytics", "SEO", "Social Media"]\nbudget = 200000\nactive = true\n\n[company.revenue]\n"2023" = 2500000\n"2022" = 1800000\n"2021" = 1200000\n\n[[company.clients]]\nid = "C001"\nname = "Global Enterprises"\nindustry = "Finance"\ncontractValue = 500000\nstartDate = "2023-01-15"\nstatus = "active"\n\n[company.features]\nai = true\ncloud = true\nmobile = true\nanalytics = true';
              case 'protobuf':
                return 'syntax = "proto3";\n\npackage codemapper;\n\nmessage Company {\n  string name = 1;\n  int32 founded = 2;\n  Headquarters headquarters = 3;\n  repeated Department departments = 4;\n  Revenue revenue = 5;\n  repeated Client clients = 6;\n  Features features = 7;\n}\n\nmessage Headquarters {\n  string address = 1;\n  string city = 2;\n  string state = 3;\n  string zipCode = 4;\n  string country = 5;\n}\n\nmessage Department {\n  string name = 1;\n  string head = 2;\n  int32 teamSize = 3;\n  repeated string technologies = 4;\n  int32 budget = 5;\n  bool active = 6;\n}\n\nmessage Revenue {\n  int32 year2023 = 1;\n  int32 year2022 = 2;\n  int32 year2021 = 3;\n}\n\nmessage Client {\n  string id = 1;\n  string name = 2;\n  string industry = 3;\n  int32 contractValue = 4;\n  string startDate = 5;\n  string status = 6;\n}\n\nmessage Features {\n  bool ai = 1;\n  bool cloud = 2;\n  bool mobile = 3;\n  bool analytics = 4;\n}';
              case 'avro':
                return '{\n  "type": "record",\n  "name": "Company",\n  "fields": [\n    {"name": "name", "type": "string"},\n    {"name": "founded", "type": "int"},\n    {\n      "name": "headquarters",\n      "type": {\n        "type": "record",\n        "name": "Headquarters",\n        "fields": [\n          {"name": "address", "type": "string"},\n          {"name": "city", "type": "string"},\n          {"name": "state", "type": "string"},\n          {"name": "zipCode", "type": "string"},\n          {"name": "country", "type": "string"}\n        ]\n      }\n    },\n    {\n      "name": "departments",\n      "type": {\n        "type": "array",\n        "items": {\n          "type": "record",\n          "name": "Department",\n          "fields": [\n            {"name": "name", "type": "string"},\n            {"name": "head", "type": "string"},\n            {"name": "teamSize", "type": "int"},\n            {"name": "technologies", "type": {"type": "array", "items": "string"}},\n            {"name": "budget", "type": "int"},\n            {"name": "active", "type": "boolean"}\n          ]\n        }\n      }\n    }\n  ]\n}';
              default:
                return '{\n  "company": {\n    "name": "TechCorp Solutions",\n    "founded": 2018,\n    "headquarters": {\n      "address": "123 Innovation Drive",\n      "city": "San Francisco",\n      "state": "CA",\n      "zipCode": "94105",\n      "country": "USA"\n    },\n    "departments": [\n      {\n        "name": "Engineering",\n        "head": "Sarah Johnson",\n        "teamSize": 25,\n        "technologies": ["React", "Node.js", "Python", "AWS"],\n        "budget": 500000,\n        "active": true\n      }\n    ],\n    "revenue": {\n      "2023": 2500000,\n      "2022": 1800000,\n      "2021": 1200000\n    },\n    "clients": [\n      {\n        "id": "C001",\n        "name": "Global Enterprises",\n        "industry": "Finance",\n        "contractValue": 500000,\n        "startDate": "2023-01-15",\n        "status": "active"\n      }\n    ],\n    "features": {\n      "ai": true,\n      "cloud": true,\n      "mobile": true,\n      "analytics": true\n    }\n  }\n}';
            }
          };

          const getDefaultParsedData = (format: SupportedFormat): any => {
            switch (format) {
              case 'json':
                return {
                  company: {
                    name: "TechCorp Solutions",
                    founded: 2018,
                    headquarters: {
                      address: "123 Innovation Drive",
                      city: "San Francisco",
                      state: "CA",
                      zipCode: "94105",
                      country: "USA"
                    },
                    departments: [
                      {
                        name: "Engineering",
                        head: "Sarah Johnson",
                        teamSize: 25,
                        technologies: ["React", "Node.js", "Python", "AWS"],
                        budget: 500000,
                        active: true
                      },
                      {
                        name: "Marketing",
                        head: "Mike Chen",
                        teamSize: 12,
                        technologies: ["Analytics", "SEO", "Social Media"],
                        budget: 200000,
                        active: true
                      }
                    ],
                    revenue: {
                      "2023": 2500000,
                      "2022": 1800000,
                      "2021": 1200000
                    },
                    clients: [
                      {
                        id: "C001",
                        name: "Global Enterprises",
                        industry: "Finance",
                        contractValue: 500000,
                        startDate: "2023-01-15",
                        status: "active"
                      }
                    ],
                    features: {
                      ai: true,
                      cloud: true,
                      mobile: true,
                      analytics: true
                    }
                  }
                };
              case 'yaml':
                return {
                  company: {
                    name: "TechCorp Solutions",
                    founded: 2018,
                    headquarters: {
                      address: "123 Innovation Drive",
                      city: "San Francisco",
                      state: "CA",
                      zipCode: "94105",
                      country: "USA"
                    },
                    departments: [
                      {
                        name: "Engineering",
                        head: "Sarah Johnson",
                        teamSize: 25,
                        technologies: ["React", "Node.js", "Python", "AWS"],
                        budget: 500000,
                        active: true
                      },
                      {
                        name: "Marketing",
                        head: "Mike Chen",
                        teamSize: 12,
                        technologies: ["Analytics", "SEO", "Social Media"],
                        budget: 200000,
                        active: true
                      }
                    ],
                    revenue: {
                      "2023": 2500000,
                      "2022": 1800000,
                      "2021": 1200000
                    },
                    clients: [
                      {
                        id: "C001",
                        name: "Global Enterprises",
                        industry: "Finance",
                        contractValue: 500000,
                        startDate: "2023-01-15",
                        status: "active"
                      }
                    ],
                    features: {
                      ai: true,
                      cloud: true,
                      mobile: true,
                      analytics: true
                    }
                  }
                };
              case 'xml':
                return {
                  company: {
                    name: ["TechCorp Solutions"],
                    founded: ["2018"],
                    headquarters: {
                      address: ["123 Innovation Drive"],
                      city: ["San Francisco"],
                      state: ["CA"],
                      zipCode: ["94105"],
                      country: ["USA"]
                    },
                    departments: [
                      {
                        department: {
                          name: ["Engineering"],
                          head: ["Sarah Johnson"],
                          teamSize: ["25"],
                          technologies: [
                            { technology: ["React"] },
                            { technology: ["Node.js"] },
                            { technology: ["Python"] },
                            { technology: ["AWS"] }
                          ],
                          budget: ["500000"],
                          active: ["true"]
                        }
                      },
                      {
                        department: {
                          name: ["Marketing"],
                          head: ["Mike Chen"],
                          teamSize: ["12"],
                          technologies: [
                            { technology: ["Analytics"] },
                            { technology: ["SEO"] },
                            { technology: ["Social Media"] }
                          ],
                          budget: ["200000"],
                          active: ["true"]
                        }
                      }
                    ],
                    revenue: {
                      year: [
                        { _: "2500000", value: "2023" },
                        { _: "1800000", value: "2022" },
                        { _: "1200000", value: "2021" }
                      ]
                    },
                    clients: [
                      {
                        client: {
                          id: ["C001"],
                          name: ["Global Enterprises"],
                          industry: ["Finance"],
                          contractValue: ["500000"],
                          startDate: ["2023-01-15"],
                          status: ["active"]
                        }
                      }
                    ],
                    features: {
                      ai: ["true"],
                      cloud: ["true"],
                      mobile: ["true"],
                      analytics: ["true"]
                    }
                  }
                };
              case 'csv':
                return [
                  { department: "Engineering", name: "Sarah Johnson", teamSize: "25", technologies: "React,Node.js,Python,AWS", budget: "500000", active: "true" },
                  { department: "Marketing", name: "Mike Chen", teamSize: "12", technologies: "Analytics,SEO,Social Media", budget: "200000", active: "true" },
                  { department: "Sales", name: "Emily Rodriguez", teamSize: "18", technologies: "CRM,Lead Generation", budget: "300000", active: "true" },
                  { client_id: "C001", client_name: "Global Enterprises", industry: "Finance", contract_value: "500000", start_date: "2023-01-15", status: "active" },
                  { client_id: "C002", client_name: "StartupXYZ", industry: "Technology", contract_value: "150000", start_date: "2023-06-01", status: "active" },
                  { year: "2023", revenue: "2500000" },
                  { year: "2022", revenue: "1800000" },
                  { year: "2021", revenue: "1200000" }
                ];
              case 'toml':
                return {
                  company: {
                    name: "TechCorp Solutions",
                    founded: 2018,
                    headquarters: {
                      address: "123 Innovation Drive",
                      city: "San Francisco",
                      state: "CA",
                      zipCode: "94105",
                      country: "USA"
                    },
                    departments: [
                      {
                        name: "Engineering",
                        head: "Sarah Johnson",
                        teamSize: 25,
                        technologies: ["React", "Node.js", "Python", "AWS"],
                        budget: 500000,
                        active: true
                      },
                      {
                        name: "Marketing",
                        head: "Mike Chen",
                        teamSize: 12,
                        technologies: ["Analytics", "SEO", "Social Media"],
                        budget: 200000,
                        active: true
                      }
                    ],
                    revenue: {
                      "2023": 2500000,
                      "2022": 1800000,
                      "2021": 1200000
                    },
                    clients: [
                      {
                        id: "C001",
                        name: "Global Enterprises",
                        industry: "Finance",
                        contractValue: 500000,
                        startDate: "2023-01-15",
                        status: "active"
                      }
                    ],
                    features: {
                      ai: true,
                      cloud: true,
                      mobile: true,
                      analytics: true
                    }
                  }
                };
              default:
                return {
                  company: {
                    name: "TechCorp Solutions",
                    founded: 2018,
                    headquarters: {
                      address: "123 Innovation Drive",
                      city: "San Francisco",
                      state: "CA",
                      zipCode: "94105",
                      country: "USA"
                    },
                    departments: [
                      {
                        name: "Engineering",
                        head: "Sarah Johnson",
                        teamSize: 25,
                        technologies: ["React", "Node.js", "Python", "AWS"],
                        budget: 500000,
                        active: true
                      }
                    ],
                    revenue: {
                      "2023": 2500000,
                      "2022": 1800000,
                      "2021": 1200000
                    },
                    clients: [
                      {
                        id: "C001",
                        name: "Global Enterprises",
                        industry: "Finance",
                        contractValue: 500000,
                        startDate: "2023-01-15",
                        status: "active"
                      }
                    ],
                    features: {
                      ai: true,
                      cloud: true,
                      mobile: true,
                      analytics: true
                    }
                  }
                };
            }
          };

          const newContent = getDefaultContent(format);
          const newParsedData = getDefaultParsedData(format);
          
          set({
            data: { 
              ...currentState.data, 
              format,
              rawData: newContent,
              parsedData: newParsedData,
              isValid: true,
              error: null
            },
            editor: { ...currentState.editor, language: format, content: newContent },
          });
        },

        setParsedData: (parsedData: any) => {
          const currentState = get();
          set({
            data: {
              ...currentState.data,
              parsedData,
              isValid: true,
              error: null,
            },
          });
        },

        setError: (error: string | null) => {
          const currentState = get();
          set({
            data: {
              ...currentState.data,
              error,
              isValid: !error,
            },
          });
        },

        setLoading: (isLoading: boolean) => {
          set({ isLoading });
        },

        updateEditor: (updates: Partial<EditorState>) => {
          const currentState = get();
          set({
            editor: { ...currentState.editor, ...updates },
          });
        },

        updateVisualization: (updates: Partial<VisualizationState>) => {
          const currentState = get();
          set({
            visualization: { ...currentState.visualization, ...updates },
          });
        },

        undo: () => {
          const currentState = get();
          if (currentState.historyIndex > 0) {
            const newIndex = currentState.historyIndex - 1;
            const previousState = currentState.history[newIndex];
            set({
              data: previousState,
              editor: { ...currentState.editor, content: previousState.rawData },
              historyIndex: newIndex,
            });
          }
        },

        redo: () => {
          const currentState = get();
          if (currentState.historyIndex < currentState.history.length - 1) {
            const newIndex = currentState.historyIndex + 1;
            const nextState = currentState.history[newIndex];
            set({
              data: nextState,
              editor: { ...currentState.editor, content: nextState.rawData },
              historyIndex: newIndex,
            });
          }
        },

        clearHistory: () => {
          const currentState = get();
          set({
            history: [currentState.data],
            historyIndex: 0,
          });
        },

        reset: () => {
          set({
            data: initialDataState,
            editor: initialEditorState,
            visualization: initialVisualizationState,
            isLoading: false,
            history: [initialDataState],
            historyIndex: 0,
          });
        },
      }),
      {
        name: 'codemapper-store',
        partialize: (state) => ({
          editor: state.editor,
          visualization: state.visualization,
        }),
      }
    ),
    {
      name: 'codemapper-store',
    }
  )
);
