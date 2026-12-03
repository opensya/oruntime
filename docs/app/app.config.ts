export default defineAppConfig({
  ui: {
    colors: {
      primary: "blue",
      secondary: "purple",
      neutral: "neutral",
    },
    footer: {
      slots: {
        root: "border-t border-default",
        left: "text-sm text-muted",
      },
    },
    pageCard: {
      slots: {
        spotlight: "bg-white/90 dark:bg-neutral-950/90",
      },
      variants: {
        variant: {
          solid: {
            root: "bg-white text-neutral-900 ring ring-neutral-950/10 dark:bg-neutral-950 dark:text-neutral-100 dark:ring-white/10",
            title: "text-neutral-950 dark:text-neutral-50",
            description: "text-neutral-600 dark:text-neutral-400",
          },
        },
      },
      compoundVariants: [
        {
          variant: "solid",
          to: true,
          class: {
            root: "hover:bg-neutral-50 dark:hover:bg-neutral-900",
          },
        },
      ],
      defaultVariants: {
        variant: "solid",
      },
    },
    prose: {
      card: {
        slots: {
          base: "group relative block my-5 p-4 sm:p-6 border border-neutral-950/10 rounded-md bg-white transition-colors dark:border-white/10 dark:bg-neutral-950",
          title: "font-semibold text-neutral-950 dark:text-neutral-50",
          description:
            "text-[15px] text-neutral-600 dark:text-neutral-400 *:first:mt-0 *:last:mb-0 *:my-1",
        },
      },
      callout: {
        variants: {
          color: {
            neutral: {
              base: "border border-neutral-950/10 bg-white text-neutral-700 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-300",
              icon: "text-neutral-900 dark:text-neutral-100",
              externalIcon: "text-neutral-500 dark:text-neutral-400",
            },
          },
        },
      },
      code: {
        base: "inline-block rounded-[6px] border-0 px-[8px] py-[2px] font-mono text-[14px]/[21px] font-medium",
        variants: {
          color: {
            neutral:
              "border-0 bg-neutral-950/5 text-highlighted dark:bg-white/5",
          },
        },
      },
      pre: {
        slots: {
          root: "relative my-[20px] rounded-[16px] border border-neutral-950/10 bg-neutral-50 p-[2px] group dark:border-white/10 dark:bg-white/5 [&>pre]:my-0! [&>pre]:rounded-[14px]!",
          header:
            "flex h-[34px] items-center gap-1.5 border-0 bg-transparent px-[12px] py-0",
          filename: "text-[12px]/[24px] text-muted",
          icon: "size-[14px] shrink-0 text-muted",
          copy: "absolute end-[6px] top-[6px] z-10 size-[26px] rounded-[6px] border-0 bg-transparent p-0 opacity-100 shadow-none hover:bg-neutral-950/5 dark:hover:bg-white/5",
          base: "font-mono text-[14px]/[24px] border-0 bg-white rounded-[14px] px-[16px] py-[14px] whitespace-pre overflow-x-auto outline-primary/25 focus-visible:outline-2 dark:bg-[#0b0c0e] **:[.line]:block **:[.line.highlight]:-mx-[16px] **:[.line.highlight]:px-[16px] **:[.line.highlight]:bg-white/5!",
        },
      },
      codeGroup: {
        slots: {
          root: "[&>[role=tabpanel]]:border-0 [&>[role=tabpanel]]:bg-transparent [&>[role=tabpanel]]:p-0 [&>[role=tabpanel]]:rounded-none relative my-[20px] rounded-[16px] border border-neutral-950/10 bg-neutral-50 p-[2px] group dark:border-white/10 dark:bg-white/5 *:not-first:my-0! *:not-first:static!",
          list: "relative flex h-[34px] items-center gap-1 overflow-x-auto border-0 bg-transparent px-[8px] py-0",
          indicator:
            "absolute inset-y-[4px] left-0 w-(--reka-tabs-indicator-size) translate-x-(--reka-tabs-indicator-position) rounded-[8px] bg-white shadow-xs transition-[translate,width] duration-200 ease-out motion-reduce:transition-none dark:bg-white/10 dark:shadow-none",
          trigger:
            "relative inline-flex items-center gap-1.5 rounded-[8px] px-[8px] py-[4px] text-[12px]/[24px] text-muted transition-colors hover:text-highlighted data-[state=active]:text-highlighted disabled:cursor-not-allowed disabled:opacity-75",
          triggerIcon: "size-[14px] shrink-0",
          triggerLabel: "truncate",
        },
      },
    },

    button: {
      defaultVariants: {
        size: "sm",
      },
    },
    badge: {
      defaultVariants: {
        size: "sm",
      },
    },
    input: {
      defaultVariants: {
        size: "sm",
      },
    },
    select: {
      defaultVariants: {
        size: "sm",
      },
    },
    textarea: {
      defaultVariants: {
        size: "sm",
      },
    },
    selectMenu: {
      defaultVariants: {
        size: "sm",
      },
    },
    inputMenu: {
      defaultVariants: {
        size: "sm",
      },
    },
    inputNumber: {
      defaultVariants: {
        size: "sm",
      },
    },
    inputTags: {
      defaultVariants: {
        size: "sm",
      },
    },
    inputDate: {
      defaultVariants: {
        size: "sm",
      },
    },
    inputTime: {
      defaultVariants: {
        size: "sm",
      },
    },
    pinInput: {
      defaultVariants: {
        size: "sm",
      },
    },
    inputRating: {
      defaultVariants: {
        size: "sm",
      },
    },
    tabs: {
      defaultVariants: {
        size: "sm",
      },
    },
    checkbox: {
      defaultVariants: {
        size: "sm",
      },
    },
    checkboxGroup: {
      defaultVariants: {
        size: "sm",
      },
    },
    radioGroup: {
      defaultVariants: {
        size: "sm",
      },
    },
    switch: {
      defaultVariants: {
        size: "sm",
      },
    },
    slider: {
      defaultVariants: {
        size: "sm",
      },
    },
    stepper: {
      defaultVariants: {
        size: "sm",
      },
    },
    calendar: {
      defaultVariants: {
        size: "sm",
      },
    },
    colorPicker: {
      defaultVariants: {
        size: "sm",
      },
    },
    fileUpload: {
      defaultVariants: {
        size: "sm",
      },
    },
    formField: {
      defaultVariants: {
        size: "sm",
      },
    },
    fieldGroup: {
      defaultVariants: {
        size: "sm",
      },
    },
    dropdownMenu: {
      defaultVariants: {
        size: "sm",
      },
    },
    contextMenu: {
      defaultVariants: {
        size: "sm",
      },
    },
    commandPalette: {
      defaultVariants: {
        size: "sm",
      },
    },
    listbox: {
      defaultVariants: {
        size: "sm",
      },
    },
  },
  seo: {
    siteName: "oruntime",
  },

  header: {
    title: "oruntime",
    to: "/",
    logo: {
      alt: "",
      light: "",
      dark: "",
    },
    search: true,
    colorMode: true,
    links: [
      {
        // label: "github",
        to: "https://github.com/opensya/oruntime",
        icon: "i-simple-icons-github",
        target: "_blanck",
      },
    ] as Array<{
      label?: string;
      icon: string;
      to?: string;
      target?: string;
    }>,
  },
  footer: {
    credits: `© ${new Date().getFullYear()}`,
    colorMode: false,
    links: [] as Array<{
      label: string;
      icon?: string;
      to?: string;
      target?: string;
    }>,
  },
  toc: {
    title: "On this page",
    bottom: {
      title: "Resources",
      edit: undefined as string | undefined,
      links: [] as Array<{
        label: string;
        icon?: string;
        to?: string;
        target?: string;
      }>,
    },
  },
});
