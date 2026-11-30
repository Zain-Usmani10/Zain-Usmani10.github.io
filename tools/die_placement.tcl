load_package atoms
project_open interstellar
read_atom_netlist -type cmp
set f [open "placement.tsv" w]
foreach_in_collection a [get_atom_nodes] {
  set t [get_atom_node_info -node $a -key TYPE]
  set l ""
  catch {set l [get_atom_node_info -node $a -key LOCATION]}
  set n [get_atom_node_info -node $a -key NAME]
  puts $f "$t\t$l\t$n"
}
close $f
project_close
